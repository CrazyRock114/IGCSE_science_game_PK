import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { agents, findings, metrics, scopes, snapshotDate } from '../public/review-data.mjs';
import { compareHistory, historyScopes } from '../public/review-history.mjs';
import { archiveFile, captureBaseline, captureProjects, rubric, snapshotId, validDate } from './review-snapshots.mjs';
import { archivePath, archived, checkEntry, checkManifest, digest, manifestFile, output, promptHeader, publicRoot, versionTag } from './prompt-protocol.mjs';

assert.ok(validDate(snapshotDate));
assert.equal(agents.length, 5);
assert.equal(metrics.length, 7);
assert.equal(metrics.reduce((sum, metric) => sum + metric.weight, 0), 100);
assert.deepEqual(scopes.map(({ id }) => id), ['first', 'live', 'candidate']);
assert.equal(new Set(agents.map((agent) => agent.id)).size, agents.length);
for (const agent of agents) {
  for (const scope of scopes) {
    const version = agent[scope.id];
    assert.match(version.sha, /^[a-f0-9]{40}$/);
    assert.equal(version.scores.length, metrics.length);
    assert.equal(version.why.length, metrics.length);
    assert.ok(version.scores.every((value) => Number.isFinite(value) && value >= 0 && value <= 10));
  }
  assert.equal(new URL(agent.liveUrl).protocol, 'https:');
  assert.match(agent.live.digest, /^[a-f0-9]{64}$/);
  assert.ok(agent.timeline.length >= 3);
  assert.ok(agent.timeline.some((entry) => agent.first.sha.startsWith(entry.sha)));
  assert.ok(agent.timeline.some((entry) => agent.candidate.sha.startsWith(entry.sha)));
  await access(new URL('../public/assets/projects/' + agent.id + '.webp', import.meta.url));
}

const history = JSON.parse(await readFile(archiveFile, 'utf8'));
assert.equal(history.schemaVersion, 1);
assert.deepEqual(history.rubric, rubric);
assert.ok(validDate(history.baseline.date));
assert.deepEqual(history.baseline.projects, captureBaseline());
assert.ok(history.snapshots.length > 0);
for (const [index, snapshot] of history.snapshots.entries()) {
  assert.ok(validDate(snapshot.date));
  assert.ok(snapshot.date >= (history.snapshots[index - 1]?.date ?? history.baseline.date));
  assert.equal(snapshot.id, snapshotId(history.snapshots.slice(0, index), snapshot.date));
  assert.deepEqual(Object.keys(snapshot.projects).sort(), agents.map(({ id }) => id).sort());
  if (index === 0) {
    assert.equal(snapshot.review, null);
  } else {
    assert.ok(snapshot.projects[snapshot.review.project]);
    assert.ok(historyScopes.some(({ id }) => id === snapshot.review.scope));
    assert.match(snapshot.review.sha, /^[a-f0-9]{40}$/);
    assert.ok(snapshot.review.note.trim());
  }
  for (const project of Object.values(snapshot.projects)) {
    assert.ok(Number.isInteger(project.reworks) && project.reworks >= 0);
    for (const key of ['merge', 'deploy', 'pilot']) assert.ok(project.release[key].trim());
    for (const { id } of historyScopes) {
      const version = project[id];
      assert.match(version.sha, /^[a-f0-9]{40}$/);
      assert.ok(version.label.trim());
      assert.equal(version.scores.length, metrics.length);
      assert.ok(version.scores.every((value) => Number.isFinite(value) && value >= 0 && value <= 10));
    }
  }
}
assert.deepEqual(history.snapshots.at(-1).projects, captureProjects(),
  'Archive the current score and release state before publishing.');
const { baseline, snapshots } = compareHistory(history);
const earliest = snapshots[0].projects;
assert.deepEqual(Object.fromEntries(agents.map(({ id }) =>
  [id, [baseline[id].total, earliest[id].live.total, earliest[id].candidate.total]])), {
  fieldwork: [65.5, 86.5, 86.5],
  catalyst: [55, 66, 77.5],
  veridia: [58, 60, 80.5],
  bay: [45, 45, 68],
  solara: [50, 70.5, 70.5],
});
assert.equal(earliest.solara.live.rankDelta, 2);
assert.equal(earliest.solara.candidate.rankDelta, 0);
assert.equal(earliest.veridia.reworks, 4);

const example = structuredClone(history);
const changed = structuredClone(example.snapshots.at(-1));
changed.projects.catalyst.candidate.scores = Array(metrics.length).fill(10);
changed.projects.catalyst.reworks += 1;
example.snapshots.push(changed);
const comparison = compareHistory(example).snapshots.at(-1).projects.catalyst;
assert.equal(comparison.candidate.rank, 1);
assert.equal(comparison.live.rankDelta, 0);
assert.equal(comparison.live.totalDelta, 0);
assert.equal(comparison.reworkDelta, 1);

const feed = JSON.parse(await readFile(manifestFile, 'utf8'));
checkManifest(feed);
const reviewed = new Map(history.snapshots.map((entry) => [entry.id, entry]));
for (const [id, current] of Object.entries(feed.projects)) {
  const latest = await readFile(new URL('prompts/' + id + '.txt', publicRoot));
  assert.equal(digest(latest), current.sha256, 'The fixed TXT link must match the issued version.');
  const names = await readdir(new URL('prompts/releases/' + id + '/', publicRoot));
  const versions = names.filter((name) => /^v\d{4,}\.json$/.test(name))
    .map((name) => Number(name.slice(1, -5))).sort((a, b) => a - b);
  assert.equal(versions[0], 1, 'Keep the first archived version.');
  assert.equal(versions.at(-1), current.version, 'The manifest must point at the newest archive.');
  assert.deepEqual(names.sort(), versions.flatMap((version) => [versionTag(version) + '.json', versionTag(version) + '.txt']).sort());
  for (const version of versions) {
    const metadata = JSON.parse(await readFile(new URL('.' + archivePath(id, version, 'json'), publicRoot), 'utf8'));
    const text = await readFile(new URL('.' + archivePath(id, version), publicRoot), 'utf8');
    assert.equal(metadata.version, version);
    const state = metadata.approval.kind === 'baseline' ? 'hold' : 'ready';
    checkEntry(id, { ...metadata, revision: version, state, state_reason: 'Archived issuance', updated_at: metadata.published_at });
    assert.equal(digest(text), metadata.sha256);
    assert.ok(text.includes(metadata.base_sha), id + ' prompt must name its pinned base.');
    if (state === 'ready') assert.ok(text.startsWith(promptHeader(id, metadata)), 'Issued prompt identity does not match its metadata.');
    assert.doesNotMatch(text, /[\u{4e00}-\u{9fff}]/u);
    const evidence = reviewed.get(metadata.review_snapshot);
    const scope = metadata.review_scope;
    assert.ok(evidence);
    assert.ok(evidence.projects[id][scope].sha === metadata.base_sha
      || (evidence.review?.project === id && evidence.review.scope === scope && evidence.review.sha === metadata.base_sha));
    assert.deepEqual(evidence.projects[id].release, metadata.release_gate);
    if (version === current.version) assert.deepEqual(metadata, archived(current));
  }
}
const archivedChanges = output('git', ['diff', '--name-only', '--diff-filter=DMR', 'HEAD', '--', 'public/prompts/releases'],
  fileURLToPath(new URL('../', import.meta.url))).trim();
assert.equal(archivedChanges, '', 'Previously committed prompt versions are immutable.');

assert.ok(findings.length > 0);
for (const path of ['index.html', 'report.html', 'history.html', 'styles.css', 'app.mjs', 'assets/mark.png', 'assets/fieldwork-outpost.webp', 'prompts/scheduled-agent.txt']) {
  await access(new URL('../public/' + path, import.meta.url));
}
console.log('Validated current rankings, ' + history.snapshots.length + ' scoring snapshots, release records and 5 versioned prompt feeds.');
