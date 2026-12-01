import assert from 'node:assert/strict';
import { open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { agents } from '../public/review-data.mjs';
import { historyScopes } from '../public/review-history.mjs';
import { archiveFile, captureBaseline, captureProjects, rubric, snapshotId, validDate } from './review-snapshots.mjs';

const [date, project, scope, description, explicitSha, ...extra] = process.argv.slice(2);
const agent = agents.find(({ id }) => id === project);
const note = description?.trim();
if (!validDate(date) || !agent || !historyScopes.some(({ id }) => id === scope) || !note || extra.length) {
  console.error('Usage: node scripts/append-review-snapshot.mjs YYYY-MM-DD PROJECT live|candidate "Review finding" [FULL_SHA]');
  process.exit(1);
}
const sha = explicitSha ?? agent[scope].sha;
assert.match(sha, /^[a-f0-9]{40}$/, 'Use a full 40-character commit SHA.');

const lockFile = new URL('./.review-history.lock', archiveFile);
const lock = await open(lockFile, 'wx').catch((error) => {
  if (error.code !== 'EEXIST') throw error;
  throw new Error('Another snapshot write holds public/.review-history.lock. Check that the writer has stopped before removing a stale lock.');
});
const temporaryFile = new URL('./.review-history.' + process.pid + '.tmp', archiveFile);
try {
  const history = JSON.parse(await readFile(archiveFile, 'utf8'));
  assert.equal(history.schemaVersion, 1);
  assert.deepEqual(history.rubric, rubric, 'Preserve the historical scoring rubric.');
  assert.deepEqual(history.baseline.projects, captureBaseline(), 'Preserve the first-version baselines.');
  assert.ok(date >= history.snapshots.at(-1).date, 'Append a date on or after the latest JST snapshot.');
  const id = snapshotId(history.snapshots, date);
  history.snapshots.push({
    id,
    date,
    review: { project, scope, sha, note },
    projects: captureProjects(),
  });
  await writeFile(temporaryFile, JSON.stringify(history, null, 2) + '\n', { flag: 'wx' });
  await rename(temporaryFile, archiveFile);
  console.log('Appended review snapshot ' + id + ' for ' + project + '/' + scope + ' at ' + sha);
} finally {
  await Promise.all([rm(temporaryFile, { force: true }), lock.close()]);
  await rm(lockFile);
}
