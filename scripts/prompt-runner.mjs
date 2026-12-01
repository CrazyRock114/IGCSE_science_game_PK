import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import {
  archived, atomicWrite, checkManifest, digest, manifestPath, output, projects, promptHeader, publisherManifestUrl, readGitRefs, shaPattern,
  showcaseOrigin, targetProblem, versionTag,
} from './prompt-protocol.mjs';

const leaseDuration = 30 * 60_000;
const taskId = (project, version) => project + ':' + versionTag(version);
const immutableKey = (entry) => digest(JSON.stringify(archived(entry)));

function observe(state, entry) {
  const previous = state.observed;
  const hash = digest(JSON.stringify(entry));
  const immutable = immutableKey(entry);
  if (previous) {
    if (entry.revision < previous.revision || entry.version < previous.version) return false;
    if (entry.revision === previous.revision) assert.equal(hash, previous.hash, 'Conflicting feed at the same revision.');
    if (entry.version === previous.version) {
      assert.equal(immutable, previous.immutable, 'A published prompt version changed.');
      assert.ok(previous.state !== 'revoked' || entry.state === 'revoked', 'A revoked version cannot be restored.');
    }
  }
  state.observed = { revision: entry.revision, version: entry.version, hash, immutable, state: entry.state };
  return true;
}

function workResult(status, job, entry, pushed) {
  return {
    status, task_id: job.id, version: entry.version, lease: job.lease, prompt_file: job.prompt_file,
    repo: entry.repo, base_sha: entry.base_sha, base_ref: entry.base_ref, target: entry.target,
    prepared_sha: job.prepared_sha, pushed,
  };
}

async function stage(context, state, command, args) {
  const { project, now } = context;
  const [owner, argument] = args;
  const job = state.job;
  if (command === 'pause') {
    if (!owner || owner !== job?.lease) return { status: 'lost_lease' };
    job.lease = null;
    return { status: 'paused', task_id: job.id };
  }

  const [manifest, publisher] = await Promise.all([context.readManifest(), context.readPublisherManifest()]);
  checkManifest(manifest);
  checkManifest(publisher);
  const entry = manifest.projects[project];
  const published = publisher.projects[project];
  if (!isDeepStrictEqual(entry, published)) {
    return { status: 'stale_feed', reason: 'Vercel and GitHub disagree',
      version: entry.version, revision: entry.revision, expected_version: published.version, expected_revision: published.revision };
  }
  if (!observe(state, entry)) return { status: 'stale_feed', revision: entry.revision };
  if (entry.state !== 'ready') {
    if (job?.version === entry.version) job.lease = null;
    return { status: entry.state, revision: entry.revision, version: entry.version, reason: entry.state_reason };
  }
  if (entry.version <= (state.completed?.version ?? 0)) {
    return { status: 'duplicate', task_id: taskId(project, entry.version), completion: state.completed };
  }

  const sameJob = job?.version === entry.version;
  if (command !== 'claim') {
    if (!owner || owner !== job?.lease) return { status: 'lost_lease' };
    if (!sameJob) {
      job.lease = null;
      return { status: 'superseded', previous: job.id, version: entry.version };
    }
  } else if (job?.lease && job.expires_at > now()) {
    return { status: 'busy', task_id: job.id };
  }

  const refs = await context.readRefs(entry);
  const problem = targetProblem(entry, refs, sameJob ? job.prepared_sha : null);
  if (problem) return problem;
  const pushed = Boolean(sameJob && job.prepared_sha && refs[entry.target.ref] === job.prepared_sha);

  if (command === 'claim') {
    const bytes = await context.readPrompt(entry.prompt_url);
    const issue = digest(bytes) !== entry.sha256 ? 'digest'
      : bytes.toString('utf8').startsWith(promptHeader(project, entry)) ? null : 'identity';
    if (issue) return { status: 'prompt_mismatch', reason: issue, task_id: taskId(project, entry.version) };
    const id = taskId(project, entry.version);
    const promptFile = join(context.stateDir, project + '-' + versionTag(entry.version) + '.txt');
    await atomicWrite(promptFile, bytes);
    state.job = {
      id, version: entry.version, lease: randomUUID(), expires_at: now() + leaseDuration, prompt_file: promptFile,
      prepared_sha: sameJob ? job.prepared_sha : null,
    };
    return workResult(sameJob ? 'resumed' : 'claimed', state.job, entry, pushed);
  }
  if (command === 'verify') {
    job.expires_at = now() + leaseDuration;
    return workResult('verified', job, entry, pushed);
  }
  if (command === 'prepare') {
    assert.match(argument ?? '', shaPattern, 'Pass the full tested commit SHA.');
    assert.notEqual(argument, entry.base_sha, 'The work commit must advance the pinned base.');
    if (pushed) assert.equal(argument, job.prepared_sha, 'The recorded commit is already on the target branch.');
    await context.checkCommit(entry, argument);
    job.prepared_sha = argument;
    job.expires_at = now() + leaseDuration;
    return workResult('prepared', job, entry, pushed);
  }
  if (command === 'finish') {
    assert.ok(pushed, 'The prepared commit must be visible on the GitHub target branch.');
    assert.match(argument ?? '', /^[1-9]\d*$/, 'Pass the GitHub PR number.');
    if (entry.target.mode === 'existing_pr') assert.equal(Number(argument), entry.target.pr);
    const pr = await context.readPr(entry.repo, argument);
    assert.equal(pr.number, Number(argument));
    assert.ok(pr.state === 'open' || pr.merged, 'The work must be on an open or merged PR.');
    assert.equal(pr.head.repo?.full_name.toLowerCase(), entry.repo.toLowerCase());
    assert.equal(pr.base.repo.full_name.toLowerCase(), entry.repo.toLowerCase());
    assert.equal('refs/heads/' + pr.head.ref, entry.target.ref);
    assert.equal(pr.head.sha, job.prepared_sha);
    if (entry.target.mode === 'new_pr') {
      assert.equal('refs/heads/' + pr.base.ref, entry.base_ref);
      assert.ok(pr.body?.includes('IGCSE-PROMPT ' + job.id), 'The new PR must identify the task.');
    }
    state.completed = {
      version: job.version, task_id: job.id, sha: job.prepared_sha,
      pr: 'https://github.com/' + entry.repo + '/pull/' + pr.number, completed_at: new Date(now()).toISOString(),
    };
    state.job = null;
    return { status: 'completed', ...state.completed };
  }
  throw new Error('Unknown runner command.');
}

export async function runPromptCommand(context, command, args = []) {
  const { stateDir, project } = context;
  assert.ok(Object.hasOwn(projects, project), 'Unknown project ID.');
  assert.ok(['claim', 'verify', 'prepare', 'finish', 'pause'].includes(command), 'Unknown runner command.');
  await mkdir(stateDir, { recursive: true });
  const path = join(stateDir, project + '.json');
  const lockPath = join(stateDir, project + '.lock');
  const lock = await open(lockPath, 'wx', 0o600).catch((error) => {
    if (error.code !== 'EEXIST') throw error;
    return null;
  });
  if (!lock) return { status: 'busy', reason: 'Another command is updating the local state.' };
  try {
    await lock.writeFile(String(process.pid) + '\n');
    const state = await readFile(path, 'utf8').then(JSON.parse).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
      return { project, job: null, completed: null, observed: null };
    });
    assert.equal(state.project, project);
    const result = await stage(context, state, command, args);
    await atomicWrite(path, JSON.stringify(state, null, 2) + '\n');
    return result;
  } finally {
    await lock.close();
    await rm(lockPath);
  }
}

async function get(address, type) {
  const url = new URL(address);
  if (type === 'json') url.searchParams.set('fresh', randomUUID());
  const response = await fetch(url, {
    cache: 'no-store', redirect: 'error', headers: { 'Cache-Control': 'no-cache, no-store' },
    signal: AbortSignal.timeout(15_000),
  });
  assert.ok(response.ok, 'Could not read the public prompt data at ' + url.origin + url.pathname + ' (HTTP ' + response.status + ').');
  return type === 'json' ? response.json() : Buffer.from(await response.arrayBuffer());
}

function sameRepository(remote, expectedRepo) {
  const match = remote.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)$/i);
  return match?.[1].replace(/\.git$/i, '').toLowerCase() === expectedRepo.toLowerCase();
}

async function main([command, project, stateDir, repoDir, ...args]) {
  assert.ok(Object.hasOwn(projects, project) && stateDir && repoDir,
    'Usage: prompt-runner.mjs claim|verify|prepare|finish|pause PROJECT STATE_DIR REPO_DIR [LEASE] [SHA|PR]');
  const cwd = resolve(repoDir);
  const git = (...words) => output('git', words, cwd).trim();
  for (const flags of [[], ['--push']]) {
    const urls = git('remote', 'get-url', '--all', ...flags, 'origin').split(/\r?\n/);
    assert.ok(urls.every((url) => sameRepository(url, projects[project])),
      'The worktree origin must be the configured GitHub repository.');
  }
  const context = {
    stateDir: resolve(stateDir), project, now: Date.now,
    readManifest: () => get(showcaseOrigin + manifestPath, 'json'),
    readPublisherManifest: () => get(publisherManifestUrl, 'json'),
    readPrompt: (path) => get(showcaseOrigin + path, 'bytes'),
    readRefs: (entry) => readGitRefs(entry.repo, [...new Set([entry.base_ref, entry.target.ref, ...entry.requires.map(({ ref }) => ref)])]),
    checkCommit: (entry, sha) => {
      assert.equal(git('rev-parse', 'HEAD'), sha, 'Use the tested worktree HEAD.');
      git('merge-base', '--is-ancestor', entry.base_sha, sha);
    },
    readPr: (repo, number) => JSON.parse(output('gh', ['api', 'repos/' + repo + '/pulls/' + number])),
  };
  console.log(JSON.stringify(await runPromptCommand(context, command, args)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
