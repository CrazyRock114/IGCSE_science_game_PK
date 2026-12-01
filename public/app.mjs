import { agents, findings, metrics, scopes, snapshotDate } from './review-data.mjs';
import { rankVersions, score } from './review-scoring.mjs';
import { compareHistory, historyScopes } from './review-history.mjs';
import { drawHistoryChart } from './history-chart.mjs';

const $ = (id) => document.getElementById(id);
const html = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const fmt = (n) => Number(n.toFixed(1)).toString();
const delta = (n) => n === 0 ? '0' : n > 0 ? '+' + fmt(n) : '−' + fmt(Math.abs(n));
const url = (agent) => 'https://github.com/' + agent.repo;
const source = (agent, version) => version.url ?? url(agent) + '/commit/' + version.sha;
const sha = (agent, version) => '<a class="hash" href="' + html(source(agent, version))
  + '" aria-label="' + html(agent.name + ' 提交 ' + version.sha) + '">' + html(version.sha.slice(0, 7)) + '</a>';
const badge = (label, kind) => '<span class="tag ' + html(kind) + '">' + html(label) + '</span>';
const byScope = (scope) =>
  rankVersions(agents.map(({ id, [scope]: version }) => ({ id, scores: version.scores })))
    .map((row) => ({ ...row, agent: agents.find(({ id }) => id === row.id) }));
const rankOf = (scope, id) => byScope(scope).find((row) => row.agent.id === id).rank;

const wrapper = (table, name) => '<div tabindex="0" role="region" aria-label="' + html(name) + '" class="table-wrap">' + table + '</div>';
const numeric = (value, cls = '') => '<td data-numeric class="' + cls + '">' + html(value) + '</td>';
const th = (name, options = '') => '<th scope="col" ' + options + '>' + html(name) + '</th>';
const rowTitle = (name) => '<th scope="row">' + html(name) + '</th>';
const dimHeaders = () => metrics.map(({ short, weight }) =>
  '<th scope="col" data-numeric>' + html(short) + '<small>' + weight + '%</small></th>').join('');

function controlGroup(id, entries, selected, onChange) {
  const root = $(id);
  for (const entry of entries) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.choice = entry.id;
    button.textContent = entry.label;
    button.setAttribute('aria-pressed', String(entry.id === selected));
    button.addEventListener('click', () => activate(entry.id));
    root.append(button);
  }
  function activate(id) {
    for (const button of root.children) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === id));
    }
    onChange(id);
  }
  activate(selected);
  return activate;
}

function projectCards() {
  return agents.map((agent) => {
    const { live, candidate } = agent;
    return '<article class="project" id="project-' + agent.id + '">'
      + '<a href="' + html(agent.liveUrl) + '" class="project-image"><img src="/assets/projects/' + agent.id
      + '.webp" width="960" height="540" loading="lazy" decoding="async" alt="' + html(agent.name + ' 生产版本画面')
      + '"></a><div class="project-body"><div class="project-top"><div><h3>' + html(agent.name) + '</h3>'
      + '<p class="agent-label">' + html(agent.agent) + '</p></div><span class="project-score">'
      + fmt(score(live.scores)) + '<small>线上分数</small></span></div><p class="project-description">'
      + html(agent.description) + '</p><p class="project-release">'
      + badge(live.label, 'wait') + ' ' + sha(agent, live) + ' '
      + (live.sha === candidate.sha && candidate.kind === 'pass' ? '' : badge(candidate.gateBadge, candidate.kind))
      + (live.sha === candidate.sha ? '' : ' ' + sha(agent, candidate))
      + '</p><div class="project-links"><a class="text-link" href="' + html(agent.liveUrl)
      + '">试玩线上版</a><a href="' + html(url(agent)) + '">GitHub</a><a href="/report.html#evidence-'
      + agent.id + '">评审证据</a></div></div></article>';
  }).join('');
}

function renderScores(scope) {
  const rows = byScope(scope);
  const heading = scopes.find((entry) => entry.id === scope);
  $('score-caption').textContent = heading.description;
  const chart = '<div class="score-card" aria-label="' + html(heading.label) + '分数图">' + rows.map(({ agent, total, rank }) =>
    '<div class="score-row"><span class="score-rank">' + rank + '</span><span class="score-identity">'
    + html(agent.short) + '</span><span class="score-track" aria-hidden="true"><span class="score-fill" style="width:'
    + total + '%"></span></span><span class="score-number">' + fmt(total) + '</span></div>').join('') + '</div>';
  const table = '<table class="data-table score-table"><thead><tr>' + th('作品') + th('提交')
    + dimHeaders() + th('总分', 'data-numeric') + '</tr></thead><tbody>' + rows.map(({ agent, total }) => {
      const version = agent[scope];
      return '<tr>' + rowTitle(agent.name) + '<td>' + sha(agent, version) + '</td>'
        + version.scores.map((value) => numeric(fmt(value))).join('') + numeric(fmt(total), 'total-col') + '</tr>';
    }).join('') + '</tbody></table>';
  $('score-board').innerHTML = chart + wrapper(table, heading.label + '七维评分');
}

function changeTable(from, to, label) {
  const table = '<table class="data-table score-table"><thead><tr>' + th('作品') + dimHeaders()
    + th('加权变化', 'data-numeric') + '</tr></thead><tbody>'
    + agents.map((agent) => {
      const before = agent[from].scores;
      const after = agent[to].scores;
      const changes = after.map((value, i) => value - before[i]);
      return '<tr>' + rowTitle(agent.name) + changes.map((value) =>
        numeric(delta(value), value > 0 ? 'gain' : 'steady')).join('')
        + numeric(delta(score(after) - score(before)), 'total-col') + '</tr>';
    }).join('') + '</tbody></table>';
  return wrapper(table, label);
}

function timeline(agent) {
  return '<p class="timeline-summary">' + html(agent.releaseSummary) + '</p><ol class="timeline">'
    + agent.timeline.map((entry) =>
      '<li><div class="timeline-head"><time datetime="' + entry.date + '">' + entry.date
      + '</time><h3>' + html(entry.title) + '</h3>' + sha(agent, entry) + badge(entry.state, entry.kind)
      + '</div><p>' + html(entry.note) + '</p></li>').join('') + '</ol>';
}

function initHome() {
  $('leader-score').textContent = fmt(byScope('live')[0].total);
  $('project-grid').innerHTML = projectCards();
  controlGroup('scope-controls', scopes, 'live', renderScores);
  $('delta-board').innerHTML = changeTable('first', 'live', '首版到线上维度变化');
  const entries = agents.map((agent) => ({ id: agent.id, label: agent.short }));
  controlGroup('timeline-controls', entries, agents[0].id, (id) => {
    $('timeline-view').innerHTML = timeline(agents.find((agent) => agent.id === id));
  });
  initPromptArchive(entries);
}

function initPromptArchive(entries) {
  const pre = $('prompt-text');
  const copy = $('copy-prompt');
  const status = $('prompt-status');
  const select = $('prompt-version');
  const download = $('download-prompt');
  const json = async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Prompt metadata unavailable');
    return response.json();
  };
  const feed = json('/prompts/manifest.json').catch(() => null);
  const stamp = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tokyo' });
  const tag = (number) => 'v' + String(number).padStart(4, '0');
  const stateLabels = { ready: '可领取', hold: '暂停领取', revoked: '已撤回' };
  let selected = agents[0].id;
  let requestNumber = 0;
  let releaseDetails = '';
  async function display(id, version) {
    const agent = agents.find((agent) => agent.id === id);
    const request = ++requestNumber;
    $('prompt-project').textContent = agent.name;
    $('prompt-title').textContent = '';
    download.removeAttribute('href');
    copy.disabled = true;
    select.disabled = true;
    status.textContent = '加载英文提示词…';
    pre.textContent = '';
    try {
      const latest = (await feed)?.projects[id];
      if (!latest) throw new Error('Prompt feed unavailable');
      const number = version ?? latest.version;
      const path = '/prompts/releases/' + id + '/' + tag(number);
      const current = number === latest.version;
      const record = current ? latest : await json(path + '.json');
      const response = await fetch(path + '.txt');
      if (!response.ok) throw new Error('Prompt unavailable');
      const prompt = await response.text();
      if (request !== requestNumber) return;
      if (version === undefined) {
        select.replaceChildren(...Array.from({ length: latest.version }, (_, i) => {
          const value = latest.version - i;
          return new Option(tag(value) + (i === 0 ? '（最新）' : ''), value);
        }));
      }
      select.disabled = false;
      select.value = number;
      $('prompt-project').textContent = agent.name + ' · ' + record.base_sha.slice(0, 7) + ' 起步';
      $('prompt-title').textContent = record.round;
      download.href = current ? '/prompts/' + id + '.txt' : path + '.txt';
      download.download = current ? id + '-next-iteration.txt' : id + '-' + tag(number) + '.txt';
      pre.textContent = prompt;
      pre.scrollTop = 0;
      releaseDetails = tag(number) + ' · ' + (current ? stateLabels[latest.state] : '历史归档')
        + ' · ' + (current ? '更新 ' : '发布 ') + stamp.format(new Date(record.updated_at ?? record.published_at)) + ' JST';
      status.textContent = releaseDetails;
      copy.disabled = false;
    } catch {
      if (request === requestNumber) status.textContent = '无法读取发布档案，请刷新重试。';
    }
  }
  controlGroup('prompt-controls', entries, selected, (id) => {
    selected = id;
    display(id);
  });
  select.addEventListener('change', () => display(selected, Number(select.value)));
  copy.addEventListener('click', async () => {
    const request = requestNumber;
    try {
      await navigator.clipboard.writeText(pre.textContent);
      if (request === requestNumber) status.textContent = releaseDetails + ' · 已复制完整英文提示词。';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (request === requestNumber) status.textContent = releaseDetails + ' · 已选中文字，可按系统快捷键复制。';
    }
  });
}

function rubric() {
  const table = '<table class="data-table rubric"><thead><tr>' + th('维度') + th('权重', 'data-numeric') + th('主要观察项')
    + '</tr></thead><tbody>' + metrics.map((metric) => '<tr>' + rowTitle(metric.name) + numeric(metric.weight + '%')
      + '<td>' + html(metric.description) + '</td></tr>').join('') + '</tbody></table>';
  return wrapper(table, '七维权重');
}

function rankings() {
  const table = '<table class="data-table"><thead><tr>' + th('作品') + scopes.map((entry) => th(entry.label)).join('')
    + th('首版到线上', 'data-numeric') + '</tr></thead><tbody>' + byScope('live').map(({ agent }) =>
      '<tr>' + rowTitle(agent.name) + scopes.map(({ id }) => '<td><strong>' + fmt(score(agent[id].scores))
        + '</strong> · 第 ' + rankOf(id, agent.id) + ' 名<br>' + sha(agent, agent[id]) + '</td>').join('')
      + numeric(delta(score(agent.live.scores) - score(agent.first.scores)), 'gain') + '</tr>').join('') + '</tbody></table>';
  return wrapper(table, '首版、生产和候选排名');
}

function releaseTable() {
  const table = '<table class="data-table"><thead><tr>' + th('作品') + th('独立发现阻断次数', 'data-numeric')
    + th('最新合并判断') + th('当前生产 / 上线判断') + th('计分课堂试点')
    + '</tr></thead><tbody>' + agents.map((agent) => '<tr>' + rowTitle(agent.name)
      + numeric(agent.timeline.filter((entry) => entry.kind === 'hold').length)
      + '<td>' + html(agent.release.merge) + '</td><td>' + html(agent.release.deploy)
      + '</td><td>' + html(agent.release.pilot) + '</td></tr>').join('') + '</tbody></table>';
  return wrapper(table, '合并、上线、试点门槛');
}

function evidenceTable(agent) {
  const table = '<table class="data-table"><thead><tr>' + th('维度') + scopes.map((entry) => th(entry.label)).join('')
    + '</tr></thead><tbody>' + metrics.map((metric, idx) => '<tr>' + rowTitle(metric.short)
      + scopes.map(({ id }) => '<td>' + agent[id].scores[idx] + ' · ' + html(agent[id].why[idx]) + '</td>').join('')
    + '</tr>').join('') + '</tbody></table>';
  return wrapper(table, agent.name + ' 各项分数依据');
}

function evidenceCard(agent) {
  const { checks, limits, live, candidate } = agent;
  return '<details class="report-details" id="evidence-' + agent.id + '" open><summary>'
    + html(agent.name) + ' · ' + html(agent.agent) + '</summary><p><strong>生产提交</strong> '
    + sha(agent, live) + ' · <strong>最新候选</strong> ' + sha(agent, candidate) + '</p>'
    + '<p class="fingerprint">线上样本 <code>' + html(live.asset) + '</code> · SHA-256 <code>' + html(live.digest) + '</code></p>'
    + '<div class="verdict">' + html(agent.releaseSummary) + '</div><h3>复验与主要观察</h3><ul>'
    + checks.map((check) => '<li>' + html(check) + '</li>').join('')
    + '</ul><p><strong>覆盖边界</strong> ' + html(limits) + '</p>'
    + evidenceTable(agent)
    + '<div class="evidence-linkrow"><a class="text-link" href="' + html(agent.liveUrl) + '">生产入口</a>'
    + '<a class="text-link" href="' + html(url(agent)) + '">源码仓库</a>'
    + agent.links.map((link) => '<a class="text-link" href="' + html(link.url) + '">' + html(link.name) + '</a>').join('')
    + '</div></details>';
}

function downloadCsv(filename, rows, date = snapshotDate) {
  const csv = '\uFEFF' + rows.map((row) => row.map((value) => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename + '-' + date + '.csv';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function initReport() {
  $('report-findings').innerHTML = findings.map((finding) => '<article class="finding"><h3>' + html(finding.title)
    + '</h3><p>' + html(finding.body) + '</p></article>').join('');
  $('rubric').innerHTML = rubric();
  $('report-rankings').innerHTML = rankings();
  $('report-deltas').innerHTML = changeTable('first', 'live', '首版到线上维度变化');
  $('report-candidate-deltas').innerHTML = changeTable('live', 'candidate', '线上到候选维度变化');
  $('gate-board').innerHTML = releaseTable();
  $('gate-entries').innerHTML = agents.map((agent) => '<details class="report-details"><summary>'
    + html(agent.name) + ' 放行记录</summary>' + timeline(agent) + '</details>').join('');
  $('evidence-list').innerHTML = agents.map(evidenceCard).join('');
  let originallyClosed = [];
  window.addEventListener('beforeprint', () => {
    originallyClosed = [...document.querySelectorAll('.report-details:not([open])')];
    for (const details of originallyClosed) details.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const details of originallyClosed) details.open = false;
  });
  $('print-report').addEventListener('click', () => window.print());
  $('export-scores').addEventListener('click', () => downloadCsv('igcse-scores', [
    ['快照日期 JST', '作品', 'Agent', '范围', '提交 SHA', '名次', ...metrics.map((metric) => metric.name), '总分'],
    ...agents.flatMap((agent) => scopes.map(({ id, label }) => [
      snapshotDate, agent.name, agent.agent, label, agent[id].sha, rankOf(id, agent.id), ...agent[id].scores, score(agent[id].scores),
    ])),
  ]));
  $('export-gates').addEventListener('click', () => downloadCsv('igcse-release-gates', [
    ['快照日期 JST', '作品', '里程碑日期', '版本/候选', '提交或基线', '结果', '证据', '引用'],
    ...agents.flatMap((agent) => agent.timeline.map((entry) => [
      snapshotDate, agent.name, entry.date, entry.title, entry.sha, entry.state, entry.note, source(agent, entry),
    ])),
  ]));
}

const historyReleaseLabels = [
  ['merge', '候选合并'],
  ['deploy', '生产上线'],
  ['pilot', '计分课堂'],
];

function rankChange(change) {
  if (change === 0) return '名次持平';
  return (change > 0 ? '上升 ' : '下降 ') + Math.abs(change) + ' 名';
}

function historyRank(version) {
  return '<span class="history-rank"><strong>' + fmt(version.total) + '</strong> · 第 ' + version.rank + ' 名'
    + '<small>分数 ' + delta(version.totalDelta) + ' · ' + rankChange(version.rankDelta) + '</small></span>';
}

function historyIndex(snapshots, agent) {
  const table = '<table class="data-table history-index"><thead><tr>' + th('JST 快照')
    + th('线上版', 'data-numeric') + th('候选版', 'data-numeric') + th('累计返工', 'data-numeric')
    + '</tr></thead><tbody>' + [...snapshots].reverse().map(({ id, date, review, projects }) => {
      const { live, candidate, reworks, reworkDelta } = projects[agent.id];
      const status = !review ? '首批归档' : review.project === agent.id ? '本次复验' : '沿用上次';
      const added = reworkDelta ? ' <small>(' + delta(reworkDelta) + ')</small>' : '';
      return '<tr><th scope="row"><time datetime="' + date + '">' + date + '</time><small>第 ' + id.split('.').at(-1)
        + ' 条 · ' + status + '</small></th><td data-numeric>' + historyRank(live) + '</td><td data-numeric>'
        + historyRank(candidate) + '</td><td data-numeric>' + reworks + added + '</td></tr>';
    }).join('') + '</tbody></table>';
  return wrapper(table, agent.name + ' 历次快照');
}

function versionCards(entry, agent) {
  return historyScopes.map(({ id, label }) => {
    const version = entry[id];
    const exactSha = '<a class="hash" href="' + html(source(agent, version)) + '">' + html(version.sha) + '</a>';
    return '<article class="history-version ' + id + '"><h3>' + label + '</h3><p>' + html(version.label)
      + (version.gateBadge ? ' · ' + html(version.gateBadge) : '') + '</p><p>' + exactSha + '</p></article>';
  }).join('');
}

function historyDimensions(baseline, { live, candidate }, comparison) {
  function cell(version, i) {
    const change = version.dimensionDeltas[i];
    const style = change > 0 ? 'gain' : change < 0 ? 'history-down' : 'steady';
    return '<td data-numeric>' + fmt(version.scores[i]) + ' <span class="' + style + '">(' + delta(change) + ')</span></td>';
  }
  const table = '<table class="data-table history-dimensions"><thead><tr>' + th('维度') + th('权重', 'data-numeric')
    + th('首版', 'data-numeric') + th('线上版', 'data-numeric') + th('候选版', 'data-numeric') + '</tr></thead><tbody>'
    + metrics.map(({ short, weight }, i) => '<tr>' + rowTitle(short) + numeric(weight + '%')
      + numeric(fmt(baseline.scores[i])) + cell(live, i) + cell(candidate, i) + '</tr>').join('')
    + '</tbody></table>';
  return '<p class="history-note">各维度满分为 10。括号内为' + comparison + '的变化。</p>' + wrapper(table, '七维历史分数');
}

function historyReview(snapshot, selected) {
  if (!snapshot.review) return '首批归档。保留 ' + snapshot.date + ' 已核验的评分与放行记录。';
  const { project, scope, sha: observed, note } = snapshot.review;
  const tested = agents.find(({ id }) => id === project);
  const label = historyScopes.find(({ id }) => id === scope).label;
  if (tested.id !== selected.id) return '本次复验 ' + html(tested.name) + ' 的' + label + '。所选项目沿用上次记录。';
  const scored = snapshot.projects[project][scope].sha;
  return label + '复验 · ' + sha(tested, { sha: observed }) + '。' + html(note)
    + (scored === observed ? '' : ' 该阶段评分仍对应 ' + sha(tested, { sha: scored }) + '。');
}

function historyCsv(history, view) {
  const headers = ['快照编号', '日期 JST', '作品', '阶段', '评分 SHA', ...metrics.map(({ name }) => name),
    '总分', '较前分差', '名次', '较前名次上升', '累计返工', '新增返工', ...historyReleaseLabels.map(([, label]) => label),
    '本次复验 SHA', '复验说明'];
  const baseline = agents.map(({ name, id }) => {
    const { sha: version, scores, total, rank } = view.baseline[id];
    return ['首版基线', history.baseline.date, name, '首版', version, ...scores, total, '', rank, '', '', '', '', '', '', '', ''];
  });
  const recorded = view.snapshots.flatMap((snapshot) => agents.flatMap((agent) => {
    const entry = snapshot.projects[agent.id];
    return historyScopes.map(({ id: scope, label }) => {
      const { sha: version, scores, total, totalDelta, rank, rankDelta } = entry[scope];
      const review = snapshot.review?.project === agent.id && snapshot.review.scope === scope ? snapshot.review : null;
      return [snapshot.id, snapshot.date, agent.name, label, version, ...scores, total, totalDelta, rank, rankDelta,
        entry.reworks, entry.reworkDelta ?? '', ...historyReleaseLabels.map(([key]) => entry.release[key]),
        review?.sha ?? '', review?.note ?? ''];
    });
  }));
  return [headers, ...baseline, ...recorded];
}

async function initHistory() {
  let history;
  let view;
  try {
    const response = await fetch('/review-history.json');
    if (!response.ok) throw new Error('History unavailable');
    history = await response.json();
    view = compareHistory(history);
  } catch {
    $('history-status').textContent = '历史记录载入失败，请刷新重试。';
    return;
  }

  const { baseline, snapshots } = view;
  const select = $('history-snapshot');
  const canvas = $('history-chart');
  const last = snapshots.at(-1);
  let agent = agents[0];
  const selection = () => snapshots[Number(select.value)];
  function renderChart() {
    const entry = selection().projects[agent.id];
    canvas.setAttribute('aria-label', agent.name + '。首版 ' + fmt(baseline[agent.id].total) + ' 分。'
      + selection().date + ' 线上版 ' + fmt(entry.live.total) + ' 分，候选版 ' + fmt(entry.candidate.total) + ' 分。');
    drawHistoryChart(canvas, baseline[agent.id].total, snapshots.map(({ id, projects }) => ({
      id, live: projects[agent.id].live.total, candidate: projects[agent.id].candidate.total,
    })), Number(select.value));
  }
  function renderDetail() {
    const snapshot = selection();
    const current = snapshot.projects[agent.id];
    $('history-review').innerHTML = historyReview(snapshot, agent);
    $('history-versions').innerHTML = versionCards(current, agent);
    $('history-dimensions').innerHTML = '<p class="history-note history-baseline">首个可玩提交 '
      + sha(agent, baseline[agent.id]) + ' · ' + fmt(baseline[agent.id].total) + ' 分</p>'
      + historyDimensions(baseline[agent.id], current, snapshot.comparedWith ? '上次同阶段' : '首版');
    $('history-release').innerHTML = '<dl class="history-gates">' + historyReleaseLabels.map(([key, label]) =>
      '<div><dt>' + label + '</dt><dd>' + html(current.release[key]) + '</dd></div>').join('') + '</dl>';
    renderChart();
  }

  select.replaceChildren(...snapshots.map(({ id }, index) => new Option(id, index)).reverse());
  select.value = snapshots.length - 1;
  $('history-content').hidden = false;
  controlGroup('history-controls', agents.map(({ id, short }) => ({ id, label: short })), agent.id, (id) => {
    agent = agents.find((entry) => entry.id === id);
    $('history-status').textContent = agent.name + ' · ' + snapshots.length + ' 个已存快照';
    $('history-index').innerHTML = historyIndex(snapshots, agent);
    renderDetail();
  });
  select.addEventListener('change', renderDetail);
  new ResizeObserver(renderChart).observe(canvas);
  $('history-export').disabled = false;
  $('history-export').addEventListener('click', () => downloadCsv('igcse-review-history', historyCsv(history, view), last.date));
}

if (document.body.dataset.page === 'home') initHome();
if (document.body.dataset.page === 'report') initReport();
if (document.body.dataset.page === 'history') initHistory();
