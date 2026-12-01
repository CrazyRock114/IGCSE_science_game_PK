import { agents, metrics } from '../public/review-data.mjs';

export const archiveFile = new URL('../public/review-history.json', import.meta.url);
export const rubric = metrics.map(({ name, weight }) => ({ name, weight }));

export function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export function captureBaseline() {
  return Object.fromEntries(agents.map(({ id, first }) => [id, { sha: first.sha, scores: [...first.scores] }]));
}

function captureVersion({ sha, scores, label, gateBadge }) {
  return { sha, scores: [...scores], label, ...(gateBadge && { gateBadge }) };
}

export function captureProjects() {
  return Object.fromEntries(agents.map(({ id, live, candidate, release, timeline }) => [id, {
    live: captureVersion(live),
    candidate: captureVersion(candidate),
    reworks: timeline.filter(({ kind }) => kind === 'hold').length,
    release: { ...release },
  }]));
}

export function snapshotId(snapshots, date) {
  return date + '.' + (snapshots.filter((snapshot) => snapshot.date === date).length + 1);
}
