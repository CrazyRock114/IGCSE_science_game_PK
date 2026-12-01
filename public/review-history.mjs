import { rankVersions } from './review-scoring.mjs';

export const historyScopes = [
  { id: 'live', label: '线上版' },
  { id: 'candidate', label: '候选版' },
];

function board(versions) {
  const ranked = rankVersions(Object.entries(versions).map(([id, version]) => ({ id, scores: version.scores })));
  return Object.fromEntries(ranked.map(({ id, ...result }) => [id, { ...versions[id], ...result }]));
}

export function compareHistory(history) {
  const baseline = board(history.baseline.projects);
  let previous;
  const snapshots = history.snapshots.map((snapshot) => {
    const entries = Object.entries(snapshot.projects);
    const boards = historyScopes.map(({ id: scope }) =>
      [scope, board(Object.fromEntries(entries.map(([id, versions]) => [id, versions[scope]])))]);
    const projects = Object.fromEntries(entries.map(([id, recorded]) => {
      const versions = Object.fromEntries(boards.map(([scope, currentBoard]) => {
        const current = currentBoard[id];
        const reference = previous?.projects[id][scope] ?? baseline[id];
        return [scope, {
          ...current,
          totalDelta: current.total - reference.total,
          rankDelta: reference.rank - current.rank,
          dimensionDeltas: current.scores.map((value, index) => value - reference.scores[index]),
        }];
      }));
      return [id, {
        ...recorded,
        ...versions,
        reworkDelta: previous ? recorded.reworks - previous.projects[id].reworks : null,
      }];
    }));
    const compared = { ...snapshot, projects, comparedWith: previous?.id ?? null };
    previous = compared;
    return compared;
  });
  return { baseline, snapshots };
}
