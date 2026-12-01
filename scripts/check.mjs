import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { agents, findings, metrics, scopes, snapshotDate } from '../public/review-data.mjs';
import { compareHistory, historyScopes } from '../public/review-history.mjs';
import { archiveFile, captureBaseline, captureProjects, rubric, snapshotId, validDate } from './review-snapshots.mjs';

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
  const prompt = await readFile(new URL('../public/prompts/' + agent.id + '.txt', import.meta.url), 'utf8');
  assert.ok(prompt.includes(agent.candidate.sha), agent.id + ' prompt must target its candidate');
  assert.ok(prompt.includes(agent.liveUrl), agent.id + ' prompt must include production');
  assert.doesNotMatch(prompt, /[\u{4e00}-\u{9fff}]/u);
  assert.ok(prompt.length > 1200);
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

assert.ok(findings.length > 0);
for (const path of ['index.html', 'report.html', 'history.html', 'styles.css', 'app.mjs', 'assets/mark.png', 'assets/fieldwork-outpost.webp']) {
  await access(new URL('../public/' + path, import.meta.url));
}
console.log('Validated current rankings, ' + history.snapshots.length + ' archived snapshots, both stage comparisons, release records and 5 English prompts.');
