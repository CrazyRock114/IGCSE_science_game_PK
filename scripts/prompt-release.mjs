import assert from 'node:assert/strict';
import { mkdir, open, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { agents } from '../public/review-data.mjs';
import { archiveFile as historyFile } from './review-snapshots.mjs';
import {
  archivePath, archived, atomicWrite, checkEntry, checkManifest, checkTask, digest,
  manifestFile, output, projects, promptHeader, publicRoot, readGitRefs, showcaseRepo, targetProblem, versionTag,
} from './prompt-protocol.mjs';

const asJson = (value) => JSON.stringify(value, null, 2) + '\n';
const root = fileURLToPath(new URL('../', import.meta.url));
const file = (path) => fileURLToPath(new URL('.' + path, publicRoot));
const gh = (...args) => JSON.parse(output('gh', ['api', ...args]));
const login = () => gh('user').login;
const snapshot = async (id) => {
  const data = JSON.parse(await readFile(historyFile, 'utf8'));
  const found = id ? data.snapshots.find((entry) => entry.id === id) : data.snapshots.at(-1);
  assert.ok(found, 'No matching independent review snapshot.');
  return found;
};
const draftName = (project, version) => project + '-' + versionTag(version) + '.json';
const draftPath = (project, version) => 'review/drafts/' + draftName(project, version);
const marker = (project, task) => 'IGCSE-PROMPT-REVIEW ' + project + ' ' + versionTag(task.version) + ' ' + task.sha256;

export function selectIndependentReview({ project, task, author, head, reviews, eligible }) {
  const decisions = new Map();
  const states = new Set(['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED']);
  const conflicted = new Set([author.toLowerCase()]);
  // The CATALYST v0002 draft reviews the release authored and merged by this account.
  if (project === 'catalyst' && task.version === 2) conflicted.add('mkey1588-glitch');
  for (const review of [...reviews].sort((a, b) => a.id - b.id)) {
    const reviewer = review.user?.login.toLowerCase();
    if (reviewer && !conflicted.has(reviewer) && eligible.has(reviewer) && states.has(review.state)) {
      decisions.set(reviewer, review);
    }
  }
  assert.ok(![...decisions.values()].some((review) => review.state === 'CHANGES_REQUESTED'),
    'An independent reviewer has requested changes.');
  const approval = [...decisions.values()].find((review) => {
    if (review.state !== 'APPROVED' || review.commit_id !== head) return false;
    const lines = (review.body ?? '').split(/\r?\n/);
    return lines.some((line) => line.trim() === marker(project, task))
      && ['Positive', 'Negative', 'Scope'].every((label) => lines.some((line) => line.startsWith(label + ':') && line.slice(label.length + 1).trim()));
  });
  assert.ok(approval, 'A distinct eligible GitHub reviewer must approve this exact draft head and evidence.');
  return approval;
}

async function independentApproval(draft, bytes, prNumber) {
  assert.match(prNumber ?? '', /^[1-9]\d*$/, 'High-risk drafts require --review-pr NUMBER.');
  const { project, task, author } = draft;
  const pr = gh('repos/' + showcaseRepo + '/pulls/' + prNumber);
  assert.ok(pr.state === 'open' || pr.merged, 'The review PR must be open or merged.');
  assert.equal(pr.base.repo.full_name.toLowerCase(), showcaseRepo.toLowerCase());
  assert.equal(pr.head.repo?.full_name.toLowerCase(), showcaseRepo.toLowerCase());
  assert.equal(pr.base.ref, 'main');
  assert.equal(pr.user.login.toLowerCase(), author.toLowerCase(), 'The draft author must own the review PR.');
  const ref = '?ref=' + pr.head.sha;
  const remote = gh('repos/' + showcaseRepo + '/contents/' + draftPath(project, task.version) + ref);
  assert.equal(remote.encoding, 'base64');
  assert.ok(Buffer.from(remote.content, 'base64').equals(bytes), 'The reviewed PR must contain these exact draft bytes.');
  const reviews = gh('repos/' + showcaseRepo + '/pulls/' + prNumber + '/reviews', '--paginate', '--slurp').flat();
  const eligible = new Set();
  const reviewers = new Set(reviews.filter(({ user, state, author_association }) =>
    user && user.type === 'User' && user.login.toLowerCase() !== author.toLowerCase()
    && ['OWNER', 'MEMBER', 'COLLABORATOR'].includes(author_association)
    && ['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(state)).map(({ user }) => user.login.toLowerCase()));
  for (const reviewer of reviewers) {
    const role = gh('repos/' + showcaseRepo + '/collaborators/' + reviewer + '/permission');
    if (['admin', 'write'].includes(role.permission) || ['admin', 'maintain', 'write'].includes(role.role_name)) eligible.add(reviewer);
  }
  const approved = selectIndependentReview({ project, task, author, head: pr.head.sha, reviews, eligible });
  assert.equal(gh('repos/' + showcaseRepo + '/pulls/' + prNumber).head.sha, pr.head.sha,
    'The review branch changed during approval verification.');
  return { login: approved.user.login, pr: pr.number, review_id: approved.id, head: pr.head.sha };
}

function scoredBase(found, project, scope, baseSha) {
  const scored = found.projects[project][scope].sha;
  const observed = found.review?.project === project && found.review.scope === scope ? found.review.sha : scored;
  const base = baseSha ?? observed;
  assert.ok(base === scored || base === observed, 'The base SHA must appear in the specified review snapshot.');
  return base;
}

function checkDraft(found, { project, task, body }) {
  checkTask(project, task);
  scoredBase(found, project, task.review_scope, task.base_sha);
  assert.deepEqual(task.release_gate, found.projects[project].release);
  assert.equal(task.sha256, digest(body), 'The prompt text differs from the draft digest.');
  assert.ok(body.startsWith(promptHeader(project, task)), 'The prompt header must match the project, repository, version and exact base SHA.');
  assert.doesNotMatch(body, /[\u{4e00}-\u{9fff}]/u, 'Publish the iteration prompt in English.');
}

async function createDraft(manifest, [id, source], values) {
  assert.ok(Object.hasOwn(projects, id) && source && values.round && values.reason,
    'Usage: prompt-release.mjs draft PROJECT SOURCE --round ROUND --reason REASON [--base-ref REF] [--target-pr NUMBER]');
  const found = await snapshot(values.snapshot);
  const scope = values.scope ?? 'candidate';
  assert.ok(['live', 'candidate'].includes(scope));
  const base = scoredBase(found, id, scope, values['base-sha']);
  const body = await readFile(source, 'utf8');
  const currentVersion = manifest.projects[id].version;
  const version = values.version === undefined ? currentVersion + 1 : Number(values.version);
  assert.ok(Number.isSafeInteger(version) && version > currentVersion, 'Use a version above the current release.');
  const baseRef = values['base-ref'] ?? 'refs/heads/main';
  const pr = values['target-pr'];
  if (pr !== undefined) assert.match(pr, /^[1-9]\d*$/);
  const target = pr ? { mode: 'existing_pr', ref: baseRef, pr: Number(pr) }
    : { mode: 'new_pr', ref: 'refs/heads/codex/igcse-prompts/' + id + '/' + versionTag(version), pr: null };
  const draft = { project: id, author: login(), task: {
    version, round: values.round, repo: projects[id], base_sha: base, base_ref: baseRef, target,
    requires: (values.require ?? []).map((requirement) => {
      const [ref, sha, extra] = requirement.split('=');
      assert.ok(!extra);
      return { ref, sha };
    }),
    risk: values.risk ?? 'high', risk_reason: values.reason, review_snapshot: found.id, review_scope: scope,
    release_gate: found.projects[id].release, prompt_url: archivePath(id, version), sha256: digest(body),
  }, body };
  checkDraft(found, draft);
  const path = resolve(root, draftPath(id, version));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, asJson(draft), { flag: 'wx' });
  console.log(asJson({ draft: path, review_marker: marker(id, draft.task) }).trim());
}

async function immutable(path, data) {
  const existing = await readFile(path, 'utf8').catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (existing === null) await atomicWrite(path, data);
  else assert.equal(existing, data, 'An existing archive cannot be changed.');
}

async function release(manifest, source, values) {
  assert.ok(source, 'Usage: prompt-release.mjs release DRAFT [--review-pr NUMBER]');
  const bytes = await readFile(source);
  const draft = JSON.parse(bytes);
  const { project, task, author, body } = draft;
  assert.equal(basename(source), draftName(project, task.version));
  checkDraft(await snapshot(task.review_snapshot), draft);
  const publisher = login();
  if (task.risk === 'low') {
    assert.equal(publisher.toLowerCase(), author.toLowerCase(), 'Low-risk releases are published by their primary reviewer.');
  }
  const previous = manifest.projects[project];
  assert.ok(task.version > previous.version, 'Drafts must advance the current version.');
  assert.ok(previous.approval.kind === 'baseline' || previous.state !== 'ready' || task.sha256 !== previous.sha256
    || task.base_sha !== previous.base_sha || task.target.pr !== previous.target.pr,
  'The current release already contains this task.');
  const approval = task.risk === 'high'
    ? { kind: 'dual', independent: await independentApproval(draft, bytes, values['review-pr']) }
    : { kind: 'primary' };
  approval.primary = author;
  approval.published_by = publisher;
  approval.draft_sha256 = digest(bytes);
  const refs = readGitRefs(task.repo, [...new Set([task.base_ref, task.target.ref, ...task.requires.map(({ ref }) => ref)])]);
  assert.equal(targetProblem(task, refs), null, 'The target refs no longer satisfy the pinned task.');
  if (task.target.mode === 'existing_pr') {
    const pr = gh('repos/' + task.repo + '/pulls/' + task.target.pr);
    assert.equal(pr.state, 'open');
    assert.equal(pr.head.repo?.full_name.toLowerCase(), task.repo.toLowerCase());
    assert.equal('refs/heads/' + pr.head.ref, task.target.ref);
    assert.equal(pr.head.sha, task.base_sha);
  }
  const metadata = file(archivePath(project, task.version, 'json'));
  const prepared = await readFile(metadata, 'utf8').then(JSON.parse).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (prepared) approval.published_by = prepared.approval.published_by;
  const now = new Date().toISOString();
  const entry = { ...task, revision: Math.max(previous.revision + 1, task.version), state: 'ready', state_reason: 'Review complete',
    published_at: prepared?.published_at ?? now, updated_at: now, approval };
  checkEntry(project, entry);
  await immutable(file(entry.prompt_url), body);
  await immutable(metadata, asJson(archived(entry)));
  await atomicWrite(file('/prompts/' + project + '.txt'), body);
  manifest.projects[project] = entry;
  await atomicWrite(fileURLToPath(manifestFile), asJson(manifest));
  console.log(project + ' ' + versionTag(entry.version) + ' ready at control revision ' + entry.revision);
}

async function changeState(manifest, command, [id, ...words]) {
  assert.ok(Object.hasOwn(projects, id) && words.join(' ').trim(),
    'Usage: prompt-release.mjs hold|revoke PROJECT "Reason"');
  const entry = manifest.projects[id];
  const state = command === 'hold' ? 'hold' : 'revoked';
  const reason = words.join(' ').trim();
  assert.ok(entry.state !== 'revoked' || state === 'revoked', 'A revoked issue remains revoked.');
  if (entry.state === state && entry.state_reason === reason) return;
  manifest.projects[id] = { ...entry, revision: entry.revision + 1, state, state_reason: reason, updated_at: new Date().toISOString() };
  checkManifest(manifest);
  await atomicWrite(fileURLToPath(manifestFile), asJson(manifest));
  console.log(id + ' ' + versionTag(entry.version) + ' ' + state + ' at control revision ' + (entry.revision + 1));
}

async function main([command, ...args]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
    snapshot: { type: 'string' }, scope: { type: 'string' }, round: { type: 'string' }, version: { type: 'string' },
    risk: { type: 'string' }, reason: { type: 'string' }, 'base-ref': { type: 'string' },
    'base-sha': { type: 'string' }, 'target-pr': { type: 'string' },
    'review-pr': { type: 'string' }, require: { type: 'string', multiple: true },
  } });
  assert.ok(['draft', 'release', 'hold', 'revoke'].includes(command), 'Choose draft, release, hold or revoke.');
  const lockPath = resolve(root, '.prompt-release.lock');
  const lock = await open(lockPath, 'wx', 0o600).catch((error) => {
    if (error.code !== 'EEXIST') throw error;
    throw new Error('Another publication command holds .prompt-release.lock in this checkout.');
  });
  try {
    await lock.writeFile(String(process.pid) + '\n');
    const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
    checkManifest(manifest);
    if (command === 'draft') return await createDraft(manifest, positionals, values);
    if (command === 'release') return await release(manifest, positionals[0], values);
    return await changeState(manifest, command, positionals);
  } finally {
    await lock.close();
    await rm(lockPath);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
