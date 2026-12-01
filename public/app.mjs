import { agents, findings, metrics, scopes, snapshotDate } from './review-data.mjs';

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
const score = (values) => values.reduce((sum, value, i) => sum + value * metrics[i].weight, 0) / 10;
const byScope = (scope) => agents.map((agent) => ({ agent, total: score(agent[scope].scores) }))
  .sort((a, b) => b.total - a.total)
  .map((row, index, rows) => ({
    ...row, rank: rows.findIndex((other) => other.total === row.total) + 1,
  }));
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
  const pre = $('prompt-text');
  const copy = $('copy-prompt');
  const status = $('prompt-status');
  let requestNumber = 0;
  controlGroup('prompt-controls', entries, agents[0].id, async (id) => {
    const agent = agents.find((agent) => agent.id === id);
    const request = ++requestNumber;
    const path = '/prompts/' + id + '.txt';
    $('prompt-project').textContent = agent.name + ' · ' + agent.candidate.sha.slice(0, 7) + ' 起步';
    $('prompt-title').textContent = agent.promptTitle;
    $('download-prompt').href = path;
    $('download-prompt').download = id + '-next-iteration.txt';
    copy.disabled = true;
    status.textContent = '加载英文提示词…';
    pre.textContent = '';
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error('Prompt unavailable');
      const prompt = await response.text();
      if (request !== requestNumber) return;
      pre.textContent = prompt;
      pre.scrollTop = 0;
      status.textContent = '';
      copy.disabled = false;
    } catch {
      if (request === requestNumber) status.textContent = '无法读取提示词。可重试或选择下载。';
    }
  });
  copy.addEventListener('click', async () => {
    const request = requestNumber;
    try {
      await navigator.clipboard.writeText(pre.textContent);
      if (request === requestNumber) status.textContent = '完整英文提示词已复制。';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = '已选中文字，可按系统快捷键复制。';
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

function downloadCsv(filename, rows) {
  const csv = '\uFEFF' + rows.map((row) => row.map((value) => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename + '-' + snapshotDate + '.csv';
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

if (document.body.dataset.page === 'home') initHome();
if (document.body.dataset.page === 'report') initReport();
