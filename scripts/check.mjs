import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { agents, findings, metrics, scopes, snapshotDate } from '../public/review-data.mjs';

assert.match(snapshotDate, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(agents.length, 5);
assert.equal(metrics.length, 7);
assert.equal(metrics.reduce((sum, metric) => sum + metric.weight, 0), 100);
assert.deepEqual(scopes.map(({ id }) => id), ['first', 'live', 'candidate']);
assert.equal(new Set(agents.map((agent) => agent.id)).size, agents.length);
const scores = new Map();
for (const agent of agents) {
  const totals = [];
  for (const scope of scopes) {
    const version = agent[scope.id];
    assert.match(version.sha, /^[a-f0-9]{40}$/);
    assert.equal(version.scores.length, metrics.length);
    assert.equal(version.why.length, metrics.length);
    assert.ok(version.scores.every((value) => Number.isFinite(value) && value >= 0 && value <= 10));
    totals.push(version.scores.reduce((sum, value, index) => sum + value * metrics[index].weight, 0) / 10);
  }
  scores.set(agent.id, totals);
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
assert.deepEqual(Object.fromEntries(scores), {
  fieldwork: [65.5, 86.5, 86.5],
  catalyst: [55, 66, 77.5],
  veridia: [58, 60, 80.5],
  bay: [45, 45, 68],
  solara: [50, 70.5, 70.5],
});
assert.ok(findings.length > 0);
for (const path of ['index.html', 'report.html', 'styles.css', 'app.mjs', 'assets/mark.png', 'assets/fieldwork-outpost.webp']) {
  await access(new URL('../public/' + path, import.meta.url));
}
console.log('Validated 5 agents, 15 version rows, 7 weights, release timelines, 5 English prompts, and display assets.');
