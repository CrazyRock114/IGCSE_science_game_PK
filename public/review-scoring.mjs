import { metrics } from './review-data.mjs';

export function score(values) {
  return values.reduce((sum, value, index) => sum + value * metrics[index].weight, 0) / 10;
}

export function rankVersions(versions) {
  const ordered = versions.map(({ id, scores }) => ({ id, total: score(scores) }))
    .sort((a, b) => b.total - a.total);
  return ordered.map((row) => ({
    ...row,
    rank: ordered.findIndex((other) => other.total === row.total) + 1,
  }));
}
