import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { selectIndependentReview } from './prompt-release.mjs';
import { runPromptCommand } from './prompt-runner.mjs';
import { archivePath, digest, manifestFile, manifestPath, output, parseRefs, projects, promptHeader, publicRoot, versionTag } from './prompt-protocol.mjs';

const source = resolve(process.argv[2] ?? '.');
const project = process.argv[3] ?? 'fieldwork';
assert.ok(Object.hasOwn(projects, project));
const repo = projects[project];
const original = JSON.parse(await readFile(new URL('.' + archivePath(project, 1, 'json'), publicRoot), 'utf8'));
const sourcePrompt = await readFile(new URL('.' + archivePath(project, 1), publicRoot), 'utf8');
const nowIso = new Date(Date.parse(original.published_at) + 1_000).toISOString();
let clock = Date.parse(nowIso);
const fixture = await mkdtemp(join(tmpdir(), project + '-prompt-flow-'));
const remote = join(fixture, project + '.git');
const checkout = join(fixture, 'worktree');
const runGit = (directory, ...args) => output('git', args, directory).trim();
const git = (...args) => runGit(checkout, ...args);
const bare = (...args) => runGit(fixture, '--git-dir=' + remote, ...args);
const feed = JSON.parse(await readFile(manifestFile, 'utf8'));
const baseline = { ...original, revision: 1, state: 'hold', state_reason: 'Historical enrollment', updated_at: original.published_at };
feed.projects[project] = baseline;
let staleManifest;
let servedPrompt;

const textFor = (task) => Buffer.from(promptHeader(project, task) + sourcePrompt, 'utf8');

const server = createServer((request, response) => {
  if (request.url === manifestPath || request.url === '/publisher.json') {
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(request.url === manifestPath && staleManifest ? staleManifest : feed));
  } else if (request.url === feed.projects[project].prompt_url) {
    response.end(servedPrompt ?? textFor(feed.projects[project]));
  } else {
    response.writeHead(404).end();
  }
});

function issue(version) {
  const task = { ...baseline, version, revision: version, state: 'ready', state_reason: 'Isolated workflow fixture',
    updated_at: nowIso, published_at: nowIso,
    target: { mode: 'new_pr', ref: 'refs/heads/codex/igcse-prompts/' + project + '/' + versionTag(version), pr: null },
    prompt_url: archivePath(project, version),
    approval: { kind: 'dual', primary: 'primary-fixture', draft_sha256: digest(sourcePrompt),
      independent: { login: 'independent-fixture', pr: 1, review_id: 4, head: original.base_sha } },
  };
  return { ...task, sha256: digest(textFor(task)) };
}

try {
  runGit(fixture, 'clone', '--bare', '--no-hardlinks', '--quiet', source, remote);
  bare('cat-file', '-e', original.base_sha + '^{commit}');
  bare('update-ref', original.base_ref, original.base_sha);
  runGit(fixture, 'clone', '--quiet', remote, checkout);
  git('switch', '--detach', '--quiet', original.base_sha);
  assert.equal(git('rev-parse', 'HEAD'), original.base_sha);
  git('-c', 'user.name=Isolated Prompt QA', '-c', 'user.email=prompt-qa@example.invalid',
    'commit', '--allow-empty', '--quiet', '-m', 'Exercise the isolated release checkpoint');
  const work = git('rev-parse', 'HEAD');
  assert.notEqual(work, original.base_sha);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  async function get(path) {
    const response = await fetch(origin + path);
    assert.ok(response.ok);
    return response;
  }

  const prNumber = 42;
  const context = {
    project, stateDir: join(fixture, 'state'), now: () => clock,
    readManifest: async () => (await get(manifestPath)).json(),
    readPublisherManifest: async () => (await get('/publisher.json')).json(),
    readPrompt: async (path) => Buffer.from(await (await get(path)).arrayBuffer()),
    readRefs: (entry) => parseRefs(git('ls-remote', remote, entry.base_ref, entry.target.ref)),
    checkCommit: (entry, sha) => {
      assert.equal(git('rev-parse', 'HEAD'), sha);
      git('merge-base', '--is-ancestor', entry.base_sha, sha);
    },
    readPr: (_repo, number) => {
      assert.equal(Number(number), prNumber);
      const entry = feed.projects[project];
      return {
        number: prNumber, state: 'open', body: 'IGCSE-PROMPT ' + project + ':' + versionTag(entry.version),
        head: { sha: bare('rev-parse', entry.target.ref), ref: entry.target.ref.slice('refs/heads/'.length), repo: { full_name: repo } },
        base: { ref: entry.base_ref.slice('refs/heads/'.length), repo: { full_name: repo } },
      };
    },
  };
  const command = (name, ...args) => runPromptCommand(context, name, args);
  assert.equal((await command('claim')).status, 'hold');

  const v2 = issue(2);
  staleManifest = structuredClone(feed);
  feed.projects[project] = v2;
  const freshClaim = (label) => runPromptCommand({ ...context, stateDir: join(fixture, label) }, 'claim');
  const staleProduction = await freshClaim('stale-production');
  assert.equal(staleProduction.status, 'stale_feed');
  assert.equal(staleProduction.version, 1);
  assert.equal(staleProduction.expected_version, 2);
  staleManifest = undefined;

  const wrongProject = project === 'veridia' ? 'fieldwork' : 'veridia';
  servedPrompt = Buffer.from(promptHeader(wrongProject, { ...v2, repo: projects[wrongProject] }) + sourcePrompt);
  assert.deepEqual(await freshClaim('wrong-bytes'), { status: 'prompt_mismatch', reason: 'digest', task_id: project + ':v0002' });
  feed.projects[project] = { ...v2, sha256: digest(servedPrompt) };
  assert.deepEqual(await freshClaim('wrong-identity'), { status: 'prompt_mismatch', reason: 'identity', task_id: project + ':v0002' });
  assert.equal(JSON.parse(await readFile(join(fixture, 'wrong-identity', project + '.json'), 'utf8')).job, null);
  servedPrompt = undefined;
  feed.projects[project] = v2;

  bare('fetch', '--quiet', checkout, work);
  bare('update-ref', v2.base_ref, work);
  const stale = await command('claim');
  assert.equal(stale.status, 'stale_sha');
  assert.equal(stale.actual_sha, work);
  assert.equal(stale.expected_sha, original.base_sha);
  bare('update-ref', v2.base_ref, original.base_sha, work);

  const claims = await Promise.all([command('claim'), command('claim')]);
  assert.deepEqual(claims.map(({ status }) => status).sort(), ['busy', 'claimed']);
  const first = claims.find(({ status }) => status === 'claimed');
  assert.equal(first.task_id, project + ':v0002');
  assert.equal(first.base_sha, original.base_sha);
  assert.deepEqual(await readFile(first.prompt_file), textFor(v2));
  assert.equal((await command('verify', first.lease)).status, 'verified');
  assert.equal((await command('prepare', first.lease, work)).status, 'prepared');
  git('push', '--quiet', remote, work + ':' + first.target.ref);
  assert.equal((await command('claim')).status, 'busy');

  clock += 31 * 60_000;
  const resumed = await command('claim');
  assert.equal(resumed.status, 'resumed');
  assert.equal(resumed.task_id, first.task_id);
  assert.equal(resumed.prepared_sha, work);
  assert.equal(resumed.pushed, true);
  assert.notEqual(resumed.lease, first.lease);
  assert.equal((await command('verify', first.lease)).status, 'lost_lease');
  const done = await command('finish', resumed.lease, String(prNumber));
  assert.equal(done.status, 'completed');
  assert.equal(done.sha, work);
  const duplicate = await command('claim');
  assert.equal(duplicate.status, 'duplicate');
  assert.equal(duplicate.completion.sha, work);
  assert.equal(duplicate.completion.pr, 'https://github.com/' + repo + '/pull/' + prNumber);

  const v3 = issue(3);
  feed.projects[project] = v3;
  const inProgress = await command('claim');
  assert.equal(inProgress.status, 'claimed');
  assert.equal((await command('pause', inProgress.lease)).status, 'paused');
  const saved = await command('claim');
  assert.equal(saved.status, 'resumed');
  assert.equal(saved.task_id, inProgress.task_id);
  feed.projects[project] = { ...v3, revision: 4, state: 'revoked', state_reason: 'Withdrawal fixture', updated_at: new Date(clock).toISOString() };
  assert.equal((await command('verify', saved.lease)).status, 'revoked');
  assert.equal((await command('prepare', saved.lease, work)).status, 'revoked');
  assert.equal(git('ls-remote', remote, v3.target.ref), '');
  feed.projects[project] = v3;
  assert.equal((await command('claim')).status, 'stale_feed');

  const review = { id: 13, user: { login: 'independent-fixture' }, state: 'APPROVED', commit_id: original.base_sha,
    body: 'IGCSE-PROMPT-REVIEW ' + project + ' v0002 ' + v2.sha256
      + '\nPositive: Valid ref submitted once.\nNegative: Moving ref blocked.\nScope: Pinned project checkout.' };
  const reviewContext = { project, task: v2, author: 'primary-fixture', head: original.base_sha,
    eligible: new Set(['primary-fixture', 'independent-fixture']) };
  assert.equal(selectIndependentReview({ ...reviewContext, reviews: [review] }).id, 13);
  assert.throws(() => selectIndependentReview({ ...reviewContext, reviews: [{ ...review, user: { login: reviewContext.author } }] }), /distinct eligible/);
  assert.throws(() => selectIndependentReview({ ...reviewContext, head: work, reviews: [review] }), /exact draft head/);
  assert.throws(() => selectIndependentReview({ ...reviewContext, reviews: [{ ...review, body: review.body.split('\n')[0] }] }), /evidence/);
  assert.throws(() => selectIndependentReview({ ...reviewContext, reviews: [review, { ...review, id: 14, state: 'CHANGES_REQUESTED' }] }), /requested changes/);

  const catalystContext = {
    ...reviewContext,
    project: 'catalyst',
    eligible: new Set([...reviewContext.eligible, 'mkey1588-glitch']),
  };
  const catalystReview = { ...review, body: review.body.replace(' ' + project + ' v0002 ', ' catalyst v0002 ') };
  const gameAccountReview = { ...catalystReview, id: 12, user: { login: 'mkey1588-glitch' } };
  assert.equal(selectIndependentReview({ ...catalystContext, reviews: [gameAccountReview] }).id, gameAccountReview.id);
  assert.throws(() => selectIndependentReview({ ...catalystContext, author: 'mkey1588-glitch', reviews: [gameAccountReview] }), /distinct eligible/);
  assert.throws(() => selectIndependentReview({ ...catalystContext, eligible: reviewContext.eligible, reviews: [gameAccountReview] }), /distinct eligible/);
  console.log(JSON.stringify({
    project, source_sha: original.base_sha,
    freshness: 'old production manifest stopped a fresh enrollment',
    identity: 'wrong-project body rejected with both a bad digest and an otherwise matching digest',
    claim: 'one claimed and one busy with verified prompt bytes',
    duplicate: 'completed branch and PR receipt reused',
    stale_sha: 'moving local remote head blocked',
    resume: 'same prepared Git commit recovered after push and lease expiry',
    revoke: 'active lease stopped and old feed rejected',
    independent_review: 'separate reviewer and exact head required in fixture',
    environment: 'real game Git clone, loopback HTTP, simulated GitHub review and PR receipts',
  }, null, 2));
} finally {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  await rm(fixture, { recursive: true, force: true });
}
