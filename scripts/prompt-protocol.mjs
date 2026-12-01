import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { agents } from '../public/review-data.mjs';

export const showcaseRepo = 'CrazyRock114/IGCSE_science_game_PK';
export const showcaseOrigin = 'https://igcse-science-game-pk.vercel.app';
export const publicRoot = new URL('../public/', import.meta.url);
export const manifestPath = '/prompts/manifest.json';
export const manifestFile = new URL('.' + manifestPath, publicRoot);
export const publisherManifestUrl = 'https://raw.githubusercontent.com/' + showcaseRepo + '/refs/heads/main/public' + manifestPath;
export const projects = Object.fromEntries(agents.map(({ id, repo }) => [id, repo]));
export const shaPattern = /^[a-f0-9]{40}$/;
export const hashPattern = /^[a-f0-9]{64}$/;
export const versionTag = (version) => 'v' + String(version).padStart(4, '0');
export const archivePath = (id, version, extension = 'txt') =>
  '/prompts/releases/' + id + '/' + versionTag(version) + '.' + extension;
export const digest = (value) => createHash('sha256').update(value).digest('hex');

export function promptHeader(project, task) {
  return `Project: ${project}\nRepository: ${task.repo}\nVersion: ${versionTag(task.version)}\nBase SHA: ${task.base_sha}\n\n`;
}

export function checkRef(ref) {
  assert.equal(typeof ref, 'string', 'A full Git ref is required.');
  assert.match(ref, /^refs\/heads\/[A-Za-z0-9_/-][A-Za-z0-9._/-]*$/, 'Use a full branch ref under refs/heads/.');
  assert.ok(ref.split('/').every((part) => part && !part.startsWith('.') && !part.endsWith('.') && !part.endsWith('.lock'))
    && !ref.includes('..'), 'Invalid Git ref.');
}

export function checkTask(id, task) {
  assert.ok(Object.hasOwn(projects, id), 'Unknown project ID.');
  assert.equal(task.repo, projects[id], 'The repository must match the project.');
  assert.ok(Number.isSafeInteger(task.version) && task.version > 0, 'Invalid task version.');
  assert.ok(typeof task.round === 'string' && task.round.trim(), 'A round is required.');
  assert.match(task.base_sha, shaPattern, 'Use the full base SHA.');
  checkRef(task.base_ref);
  const { mode, ref, pr } = task.target;
  checkRef(ref);
  assert.ok(!['refs/heads/main', 'refs/heads/master'].includes(ref), 'Use an iteration branch as the target.');
  if (mode === 'new_pr') {
    assert.equal(ref, 'refs/heads/codex/igcse-prompts/' + id + '/' + versionTag(task.version));
    assert.notEqual(ref, task.base_ref);
    assert.equal(pr, null);
  } else {
    assert.equal(mode, 'existing_pr');
    assert.equal(ref, task.base_ref, 'An existing PR must pin the target branch head.');
    assert.ok(Number.isSafeInteger(pr) && pr > 0, 'The original PR number is required.');
  }
  assert.ok(Array.isArray(task.requires), 'Declare prerequisite ref checks.');
  for (const prerequisite of task.requires) {
    checkRef(prerequisite.ref);
    assert.match(prerequisite.sha, shaPattern);
  }
  assert.equal(new Set(task.requires.map(({ ref }) => ref)).size, task.requires.length);
  assert.ok(task.requires.every(({ ref }) => ref !== task.base_ref && ref !== task.target.ref),
    'Use the base or target fields for those refs.');
  assert.match(task.review_snapshot, /^\d{4}-\d{2}-\d{2}\.\d+$/, 'A historical review snapshot is required.');
  assert.ok(['live', 'candidate'].includes(task.review_scope));
  for (const field of ['merge', 'deploy', 'pilot']) assert.ok(task.release_gate[field]?.trim());
  assert.ok(['low', 'high'].includes(task.risk), 'Choose a review risk.');
  assert.ok(task.risk_reason?.trim(), 'A review risk rationale is required.');
  assert.equal(task.prompt_url, archivePath(id, task.version));
  assert.match(task.sha256, hashPattern);
}

function iso(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

export function checkEntry(id, entry) {
  checkTask(id, entry);
  assert.ok(Number.isSafeInteger(entry.revision) && entry.revision >= entry.version);
  assert.ok(['ready', 'hold', 'revoked'].includes(entry.state), 'Unknown publication state.');
  assert.ok(iso(entry.published_at) && iso(entry.updated_at) && entry.updated_at >= entry.published_at);
  assert.ok(entry.state_reason?.trim(), 'A publication reason is required.');
  const { approval } = entry;
  if (approval.kind === 'baseline') {
    assert.equal(entry.version, 1);
    assert.notEqual(entry.state, 'ready', 'An enrollment baseline cannot be claimed.');
  } else {
    assert.match(approval.primary, /^[A-Za-z0-9-]+$/);
    assert.match(approval.draft_sha256, hashPattern);
    assert.equal(approval.kind, entry.risk === 'high' ? 'dual' : 'primary');
    if (approval.kind === 'dual') {
      assert.match(approval.independent.login, /^[A-Za-z0-9-]+$/);
      assert.notEqual(approval.primary.toLowerCase(), approval.independent.login.toLowerCase());
      assert.ok(Number.isSafeInteger(approval.independent.pr) && approval.independent.pr > 0);
      assert.ok(Number.isSafeInteger(approval.independent.review_id) && approval.independent.review_id > 0);
      assert.match(approval.independent.head, shaPattern);
    }
  }
}

export function checkManifest(manifest) {
  assert.equal(manifest.schema_version, 1);
  assert.deepEqual(Object.keys(manifest.projects).sort(), Object.keys(projects).sort());
  for (const [id, entry] of Object.entries(manifest.projects)) checkEntry(id, entry);
}

export function archived(entry) {
  const { revision, state, state_reason, updated_at, ...version } = entry;
  return version;
}

export function output(command, args, cwd) {
  return execFileSync(command, args, { cwd, encoding: 'utf8', timeout: 20_000, maxBuffer: 4 * 1024 * 1024 });
}

export function readGitRefs(repo, refs) {
  const text = output('git', ['ls-remote', 'https://github.com/' + repo + '.git', ...refs]);
  return parseRefs(text);
}

export function parseRefs(text) {
  return Object.fromEntries(text.trim().split('\n').filter(Boolean).map((line) => {
    const [sha, ref] = line.split('\t');
    return [ref, sha];
  }));
}

export function targetProblem(entry, refs, prepared) {
  const base = refs[entry.base_ref] ?? null;
  const target = refs[entry.target.ref] ?? null;
  for (const prerequisite of entry.requires) {
    if (refs[prerequisite.ref] !== prerequisite.sha) return { status: 'prerequisite', ...prerequisite, actual_sha: refs[prerequisite.ref] ?? null };
  }
  const pushed = Boolean(prepared && target === prepared);
  const expectedBase = pushed && entry.target.ref === entry.base_ref ? prepared : entry.base_sha;
  if (base !== expectedBase) return { status: 'stale_sha', ref: entry.base_ref, expected_sha: expectedBase, actual_sha: base };
  if (entry.target.mode === 'new_pr' && target && !pushed) {
    return { status: 'target_exists', ref: entry.target.ref, actual_sha: target };
  }
  return null;
}

export async function atomicWrite(path, value) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = path + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temporary, value, { flag: 'wx', mode: 0o600 });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}
