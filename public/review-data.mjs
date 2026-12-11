export const snapshotDate = '2026-12-12';

export const metrics = [
  { name: '科学模型与读数', short: '科学读数', weight: 20, description: '典型值与边界、单位、图表与台面读数、提示与讲义是否一致。' },
  { name: '实操与计分有效性', short: '实操计分', weight: 20, description: '变量控制、有效试次、证据来源、错误或过期提交，以及奖励去重。' },
  { name: '存档与并发可靠性', short: '存档并发', weight: 15, description: '刷新、旧档、同源双标签页、失败恢复，以及试次／完成状态／XP 一致性。' },
  { name: '课堂可达性', short: '课堂可达', weight: 15, description: '新档入口、键盘、窄屏、低图形能力的可用实验路线。' },
  { name: '课纲覆盖与教学深度', short: '课纲深度', weight: 10, description: 'Core / Supplement 边界、跨主题联系、讲义与解释质量。' },
  { name: '游戏体验', short: '游戏体验', weight: 10, description: '叙事、操作反馈、探索动机、玩法连贯性与视觉表达。' },
  { name: '工程与回归可验证性', short: '工程验证', weight: 10, description: '可追溯版本、自动回归覆盖、真实工作流复测、缺陷修复后是否能稳定复验。' },
];

export const scopes = [
  { id: 'first', label: '首个可玩版', description: '锁定每个项目第一个可玩提交。用于同一原始提示词的公平交付对比。' },
  { id: 'live', label: '当前线上版', description: '以各项目最近核对过的生产域名资源为准。核验日期与提交见历史记录。' },
  { id: 'candidate', label: '最新候选或已部署新版', description: '每个项目的最新可复验提交。待合并、可合并与已经生产上线的状态见验收追踪。' },
];

export const findings = [
  { title: 'FIELDWORK 保持线上第一', body: '65.5 → 86.5，线上的 +21 分由存档 +9、实操 +6、科学读数 +4、工程验证 +2 贡献。混合版本的两次阻断在 44a1eda 一并消除。' },
  { title: 'Solara 候选挡住旧实验跨档计分', body: '线上 72，候选 75。复验确认旧 B3 被丢弃，B6、重置 token 和 120 XP 保留。新做 B3 可合法进到 240 XP。' },
  { title: 'SYNAPSE 从线上第四升到第二', body: '60 → 80.5。两条 PR 按顺序合并，最终生产构建通过存档重试与并发、C07 / B06 一致性、SYN-C3 错引与过期提交技术复验。早期 XP 分歧待对齐，独立签核与计分课堂授权待完成。' },
  { title: 'CATALYST 候选修复满槽旧档', body: '生产 75.5，候选 79，两者各居第三。真实迁移档在 115 XP 升到 level 3。已掌握的满槽旧档保留两道新题证据，冷读仍为 level 3。Round 2 等热修复上线和生产复验。' },
  { title: 'Veridian Bay 候选保护重置后的奖励', body: '候选 69.5 → 72，目前第五。真实 Chrome 的两种重置交错均保留新 B6 与 75 XP，两个不同奖励交错冷读 150 XP。游戏 PR #1 已获授权，待原仓维护者合并并发版。' },
  { title: '迭代质量由复验闭环衡量', body: 'SYNAPSE 的两条 PR 各经历两次独立退回，CATALYST 的 PR #2 三次退回，合并后生产复验又发现一处旧档阻断，FIELDWORK 的 3.1 发布候选退回两次。记录实际阻断、触发方式和最终结果，样本次数与范围不足以推断模型普遍表现。' },
];

const fieldworkRepo = 'https://github.com/CrazyRock114/IGCSE_science_game';
const fieldworkRehearsalMerge = '20dbf744079e9fab0e0800511d52fcec87e6543b';
const fieldworkKeyboard = '21f10122dbbf347f86f7dca73dd1a1038af8c95a';
const fieldworkKeyboardMerge = 'de292db3f9b60c1c6c7e9fac10292c36ad6b975e';
const catalystRepo = 'https://github.com/mkey1588-glitch/IGCSE_Science';
const catalystRetention = '80615ce6859b3c8f975f142cecda5e4e98c5fcd1';
const veridiaRepo = 'https://github.com/mkey1588-glitch/IGCSE_Science_OrchCarbonHigh';
const bayRepo = 'https://github.com/mkey1588-glitch/IGCSE_Science_4CarbonHigh';
const bayResetGuard = '80f825bdc16c7b04813d4a61d4d5efe3c5e93303';
const solaraRepo = 'https://github.com/mkey1588-glitch/IGCSE_Science_4NeonExtra';
const solaraRetryQueue = '325872ba38495c91aa7dc299eac56656c431485e';
const solaraResetIdentity = 'b8bbb2d0cb8ac7bc0c315f70866f24ef85beea36';
const antiJIssue = 'https://github.com/CrazyRock114/IGCSE_science_game_PK/issues/4';
const antiJProduction = antiJIssue + '#issuecomment-7347781273';
const antiJFieldwork = antiJIssue + '#issuecomment-7347798970';
const antiJFieldworkMain = antiJIssue + '#issuecomment-7352955206';
const antiJFieldworkKeyboard = antiJIssue + '#issuecomment-7439246609';
const antiJFieldworkKeyboardResult = antiJIssue + '#issuecomment-7446228215';
const antiJTimer = antiJIssue + '#issuecomment-7433085437';
const antiJSynapse = antiJIssue + '#issuecomment-7347818682';

const fieldworkLive = {
  sha: fieldworkKeyboardMerge,
  label: 'Round 3.1 · 四站键盘彩排已验收',
  scores: [9, 9, 9, 8, 9, 7, 9],
  asset: '/progress-store.js',
  digest: 'bd52df8ab334d3524362f8a3aed7c612e47ca56829196091de21513f28888e83',
  why: ['12 个插值错误改成确定性公式，控制、绘图、读数同源。', '光合、运动、滴定和水库任务有可判定证据与负例。', '不同试次、旧标签页、同毫秒提交和奖励去重复验通过。', '鼠标、键盘、390×844 和无 WebGL 文本实验有回归。', '覆盖三科、650 个目标实验，水库强调真实证据和单位。', '研究站叙事和任务导航清楚，探索和角色互动密度中等。', '可复跑本地、固定时钟、真实标签页及生产文件指纹。'],
};

const veridiaLive = {
  sha: '08fc53b388054fcca8a5bd81aa6d8f606cf63131',
  label: 'Round 2 已上线',
  scores: [8, 8, 8, 7, 8, 9, 9],
  asset: '/assets/index-DlCFMUZE.js',
  digest: '72582181e35e7bca289d9be1c0155f9c6ebc293c291f4e3a92f8627bc7312b8f',
  why: ['C07 和 B06 的显示与模型吻合，SYN-C3 v2.0 参数与教师讲义相符。', '生产拒绝换引、过期试次及重复评分，合法的最新试次授 300 XP 一次。', '生产实测 IDB、Web Locks、旧版隔离、两操作重试及重试期间新操作。', '生产真实键盘可做 C07、SYN-K1 和 SYN-C3，390 px 模拟视口无横向溢出。', '45 模块、72 个课纲检查点、72 条链接与 13 场跨学科危机。', '延续 v2 岛屿探索，并加入保育温室决策。', '生产主脚本匹配精确构建，课程验证与两轮生产 Chrome 复跑通过。'],
};

const catalystLive = {
  sha: '99bea7968d2f5103108e8ac4cc49712c20448aee',
  label: 'Round 1.1 已上线',
  scores: [8, 7, 6, 7, 8, 9, 9],
  asset: '/assets/index-D_HmAr8f.js',
  digest: 'b1ca8838722958c8cb45c26de02cf8a424b5159cb2f4200741c82f50d066372e',
  why: ['Pondweed 同条件两种顺序都表明 42 → 61 气泡/分钟，棱镜的白光与红光对比符合实验现象。', '同题重答和答题冒充实操均受控。证据装满的混合旧档答对明确不同的第二道现版题后仍无法升级。', '旧档的任务和 XP 可恢复，重答和刷新结果可追踪。整档跨标签并发仍待验证。', '全键盘完成首章，390×844 触控模拟通过。密度测验 Esc 关闭并恢复焦点。', '按课纲目标映射动手证据，70 条清单仍待教师核对。', '延续 Lumen Lab 剧情、角色和星座交互。', '授权合并、Vercel 状态及 65 项生产文件交叉核验。串行单测 307/307、生产浏览器回归 9/9，通过定向浏览器测试复现旧档边界。'],
};

const solaraLive = {
  sha: 'd6d959cbaf55e7405c2ec08cc14701f9d3b6816a',
  label: 'Round 1.1 已上线',
  scores: [7, 7, 6, 8, 7, 8, 8],
  asset: '/assets/index-Bv5W_04h.js',
  digest: '4df4f684e6d3d332b69464f313aac488845e5b79db5dba8a2c0dd6c609f576a4',
  why: ['蒸腾计方向、图线与读数吻合，B6 标定值保持。', 'B8 需要可比证据，重复和旧光合条件不足以再给分。', '两组同底稿交错各保留 240 XP，写入失败可重试。重置后，旧标签页的普通音效操作能恢复 450 XP 的旧任务。', '生产 Chrome 复测键盘、窄屏和无 WebGL 路线。', 'B8 获得独立流程，Core 和 Extended 覆盖仍主要沿用原版。', '手绘风格岛屿、BioDome 和协同网络仍是强项。', '构建、14 个单测和生产浏览器六组复验通过，额外独立浏览器用例发现重置边界。'],
};

export const agents = [
  {
    id: 'fieldwork', name: 'FIELDWORK', short: 'FIELDWORK', agent: 'Agent 1 · Codex',
    repo: 'CrazyRock114/IGCSE_science_game', liveUrl: 'https://igcse-science-game.vercel.app/',
    description: '以科考站为入口，将课程任务、可测量实操和水库恢复计划连在一起。',
    first: {
      sha: 'b5d5695eac40cbeeb8a9ce6ee0d8a3cf96daaa01', scores: [7, 6, 3, 8, 9, 7, 7],
      why: ['读数丰富，P4.4 在 0.96 A 时给出错误的 0.96 W。', '首版温室不足量的比较可领取 100 XP。', '过期标签页的普通变更可把已获得的 100 XP 写回 0。', '任务菜单、键盘可达和轻量文本路线成型。', '广泛覆盖三科目标与可配置实验。', '任务式科考站清晰，叙事比岛屿 RPG 简练。', '首版可构建，边界读数、证据与并发漏测。'],
    },
    live: fieldworkLive,
    candidate: {
      ...fieldworkLive, sha: fieldworkKeyboard, label: '非计分彩排键盘回归 PR #2', gateBadge: '候选已合并并核对生产', kind: 'pass',
      why: [
        ...fieldworkLive.why.slice(0, 3),
        '390×844、无 WebGL 下四站完整键盘路线通过。学校设备和真实课堂待验。',
        ...fieldworkLive.why.slice(4, 6),
        '新增可重跑的四站键盘回归，静态检查、构建和刷新一致性通过。',
      ],
    },
    promptTitle: 'Round 4 · Classroom Pilot',
    release: { merge: 'PR #1 与 PR #2 已合并。PR #2 合并为 de292db，演练回退恢复合并前文件树', deploy: 'Vercel 生产源为 de292db，49 项运行文件与合并构建逐字节一致', pilot: '可安排非计分彩排。计分需教师批准与学校实体设备核验' },
    releaseSummary: 'Agent 1 定时领取 v0004 后交付键盘回归 PR #2。四站无 WebGL 键盘正反例在 390×844 复跑通过，刷新保留 700 XP。按授权合并为 de292db，Vercel 元数据和 49/49 运行文件验证通过。候选与生产评分均保持 86.5。可进行非计分彩排，计分等学校设备与教师核验。',
    timeline: [
      { date: '2026-11-27', sha: 'b5d5695', title: '首个可玩版', state: '首版取样', kind: 'wait', note: '科考站幕间、三科实验和任务已可玩。发现温室无效比较计分、物理读数和多标签存档缺口。' },
      { date: '2026-11-27', sha: '27cca0a', title: 'Round 1 · 首批可靠性修复', state: '历史提交', kind: 'wait', note: '补上温室同控比较、首批物理公式和存档合并。剩余公式中间值后续仍需复核。' },
      { date: '2026-11-27', sha: 'c921a82', title: 'Round 2 / 3 · 实作和水库', state: '历史提交', kind: 'wait', note: '上线目标扩展到光合、运动、滴定以及需引用两套证据的水库恢复方案。' },
      { date: '2026-11-28', sha: 'c921a82', title: 'Round 3.1 · 第一份本地候选', state: '独立退回', kind: 'hold', note: '以该 SHA 为基线的未提交构建。旧标签页可使新版已接受的 Trial 1 在刷新后丢掉读数，完成和 XP 无法与记录一致。' },
      { date: '2026-11-28', sha: 'c921a82', title: 'Round 3.1 · 混合版第二份本地候选', state: '独立退回', kind: 'hold', note: '以该 SHA 为基线的未提交构建。同毫秒的旧事件键排在新版前面时，已接受的试次、完成和 20 XP 可全部回退。' },
      { date: '2026-11-28', sha: '44a1eda', title: 'Round 3.1 · 正式版', state: '生产通过', kind: 'pass', note: '固定时钟两种顺序均通过。新版先提交保留 25.05 mL 试次、完成和 20 XP。旧版先改则过期提交为 0 XP。' },
      { date: '2026-12-02', sha: 'f511e3a', url: fieldworkRepo + '/pull/1', title: 'PR #1 · 非计分课堂彩排讲义', state: '准合并', kind: 'pass', note: '基准为 44a1eda，仅新增 40 行讲义。生产窄屏文本路线的五个目标入口与水库入口通过，候选浏览器回归 21/21 与 5/5。' },
      { date: '2026-12-02', sha: 'f511e3a', url: antiJFieldwork, title: 'AntiJ · 独立讲义复验', state: '通过，可合并', kind: 'pass', note: '现网四项流程正反例通过。滴定接受 25.15 mL 并在刷新后保留结果，粗测、过冲和离群值均被拒。窄屏无 WebGL 的运动键盘路线完成。' },
      { date: '2026-12-03', sha: '20dbf74', url: fieldworkRepo + '/commit/' + fieldworkRehearsalMerge, title: 'PR #1 · 讲义合并复验', state: '已合并', kind: 'pass', note: 'main 合并了经复验的 f511e3a。父提交间的唯一源码差异是新增 40 行课堂彩排讲义。现有检查、构建和 16 项线上运行资源对照通过。' },
      { date: '2026-12-03', sha: '20dbf74', url: antiJFieldworkMain, title: 'AntiJ · 合并后独立复验', state: '回执通过', kind: 'pass', note: '复验确认 main 仅增加 40 行非计分彩排讲义。即使文件树一致，用旧候选 f511e3a 作为预期 main 也会被精确 SHA 校验拒绝。' },
      { date: '2026-12-05', sha: '21f1012', url: fieldworkRepo + '/pull/2', title: 'v0004 · 四站键盘回归', state: '总控通过，待独立回执', kind: 'wait', note: '实际定时领取后提交。只改 README 与测试脚本，四站在 390×844、无 WebGL 下键盘完成。最后刷新保留 700 XP、五个目标、三项任务和水库批准，水平溢出 0 px。' },
      { date: '2026-12-06', sha: '21f1012', url: antiJFieldworkKeyboardResult, title: 'AntiJ · 独立键盘复验', state: '通过，待合并授权', kind: 'pass', note: 'task-349 于 06:53 JST 真实定时领取。仅两项测试及说明文件变化，49 个构建文件与基准一致。四站全键盘执行，0 次鼠标输入，刷新仍为 700 XP，滴定 25.15 mL。' },
      { date: '2026-12-10', sha: 'de292db', url: fieldworkRepo + '/commit/' + fieldworkKeyboardMerge, title: 'PR #2 · 合并与生产', state: '已合并并复验上线', kind: 'pass', note: '精确两个父提交与候选文件树吻合。临时检出反做合并后恢复 20dbf74 的文件树。Vercel 生产源与 49 项构建文件一致。' },
    ],
    checks: [
      '本次取样实际重跑 npm run check。通过 650 个目标实验与 1,866 个设置，以及用旧版 c921a82 模块运行的固定时钟回归。生产存档脚本与 44a1eda 逐字节一致。',
      '前次生产浏览器：保留旧标签页，在新版确认淡粉色 25.05 mL 试次后从旧版重置。刷新后保留资格、合格均值和 20 XP，重复提交不加分。',
      '首版 P4.4 在 0.96 A、0.5 Ω 的 0.96 W 已更正为 0.4608 W。P2.1.3 在 14 mL 得 357.1429 kPa，保存、计算和刷新共用未舍入值。',
      '既有独立浏览器验收覆盖 Round 1 / 2 / 3 的任务、实操和 capstone。轮次中记录的两次本地退回以提交基线标记。',
      'f511e3a 的 npm run check、构建和差异检查通过。独立 Chrome 复跑 Round 2 通过 21/21，Round 3 通过 5/5。生产 44a1eda 在 390×844 禁用 WebGL 时，复测 Journal 五个实操目标、Connections 水库入口和键盘运行碘液试验通过。',
      '总控核对 f511e3a 仅新增 40 行讲义，生产 16/16 资源与 44a1eda 逐字节一致。AntiJ 用不同于 PR 作者的账号提交独立评审证据，并在 390×844 无 WebGL 的 Chrome 环境中用键盘完成 P1.2/6，页面水平溢出 0 px。实体设备待验。',
      '合并后复验 20dbf74 与 f511e3a 的 Git 文件树完全一致。npm run check、npm run build、差异检查及 16/16 线上运行资源逐字节对照均通过。',
      'AntiJ 通过 PK Issue #4 回写合并后讲义的正反例。总控对照派单 7350728748 与回执 7352955206、两个账号、远端 main、讲义摘要和实际差异。结论限于 20dbf74 的非计分彩排讲义。',
      'PR #2 以 20dbf74 为基准。49 个候选构建文件与基准完全一致。Chrome 的四站分数依次为 20、60、100 和 700 XP，每站刷新后保留。无效光合对照、同一时刻的运动取点、粗滴定和越界饮用水结论均未加分。合格均值为 25.15 mL。',
      'AntiJ 双通道 task-349 的首条实际定时回执为 2026-12-06 06:53:45 JST。Issue #4 的派单 7439246609 与回执 7446228215 匹配当前完整 HEAD、base 和独立账号。AntiJ 记录 1,206 次可信键盘事件、零鼠标操作，原脚本关卡与四个反例通过。',
      'de292db 重新通过锁定安装、检查及构建。四站全键盘复跑保留 20、60、100、700 XP，0 px 溢出。Vercel 生产元数据绑定当前 main，运行文件 49/49，回退演练精确匹配旧文件树。',
    ],
    limits: '尚未在真实学生课堂、实体触屏上做评估。建议教师监考并确认学校设备上的浏览器。',
    links: [
      { name: '同毫秒固定时钟回归', url: fieldworkRepo + '/blob/44a1eda3ea9799d5df6f90592a56778c1c14ff98/scripts/check-mixed-titration-order.mjs' },
      { name: '滴定浏览器回归', url: fieldworkRepo + '/blob/44a1eda3ea9799d5df6f90592a56778c1c14ff98/scripts/round2-browser-check.js' },
      { name: '非计分课堂彩排讲义 PR #1', url: fieldworkRepo + '/pull/1' },
      { name: 'AntiJ 独立讲义复验', url: antiJFieldwork },
      { name: 'AntiJ 合并后独立评审回执', url: antiJFieldworkMain },
      { name: '四站键盘回归 PR #2', url: fieldworkRepo + '/pull/2' },
      { name: 'AntiJ 对 PR #2 的派单', url: antiJFieldworkKeyboard },
      { name: 'AntiJ 精确 HEAD 的键盘验收回执', url: antiJFieldworkKeyboardResult },
      { name: 'AntiJ 双通道定时回执', url: antiJTimer },
      { name: 'main 中的非计分彩排讲义', url: fieldworkRepo + '/blob/' + fieldworkRehearsalMerge + '/docs/classroom-dry-run.md' },
    ],
  },
  {
    id: 'catalyst', name: 'CATALYST', short: 'CATALYST', agent: 'Agent 2 · Claude',
    repo: 'mkey1588-glitch/IGCSE_Science', liveUrl: 'https://igcse-science.vercel.app/',
    description: '以 Lumen Lab 的剧情任务串接扫描、实验、动态测验和星座式学习进度。',
    first: {
      sha: '8ee5538ac546986ba205ef8390195cc015e91efb', scores: [6, 4, 4, 4, 8, 9, 6],
      why: ['多个实验读数可见，Pondweed 提示及光学实操边界存在差异。', '答题与实验步骤的证据混杂，典型动作可跳过评分门槛。', '能回读单标签档，旧证据与多标签合并缺乏保护。', '首章关键操作依赖鼠标，窄屏和失去 WebGL 后的路径受限。', '广覆盖课纲，支持星座式追踪。', '剧情、NPC、任务、探索反馈形成完整的游玩循环。', '可构建和核验内容，缺少对实操证据的负例。'],
    },
    live: catalystLive,
    candidate: {
      ...catalystLive, sha: catalystRetention, label: 'Round 1.1.1 热修复 PR #3',
      scores: [8, 8, 7, 7, 8, 9, 9], gateBadge: '旧档复验通过，待维护者合并', kind: 'pass',
      why: [
        catalystLive.why[0],
        '真实迁移档同题维持 level 2，两道不同现版题可升 level 3。已掌握的满槽旧档也会保留两道新题身份。',
        '三类旧档的任务、等级、答题 XP 和两道新题证据均经冷刷新。保留正常实操和可识别旧证据，整档跨标签并发待验证。',
        ...catalystLive.why.slice(3, 6),
        '候选通过锁定安装、315/315 单测、11/11 浏览器回归和构建，另用三类存档独立复验。',
      ],
    },
    promptTitle: 'Round 1.1.1 · Preserve mastery progression in migrated saves',
    release: { merge: '80615ce 旧档复验通过并已获授权，待原仓维护者合并', deploy: '生产为 99bea79。合并发布后复验两条线上旧档路线', pilot: 'Round 2 需通过热修复生产复验。计分另需教师和实体设备核验' },
    releaseSummary: 'Agent 2 领取 v0003 后更新同一游戏 PR #3。真实迁移档及普通 Round 1 档分别在 115 与 105 XP 升到 level 3。旧随机键占满的存档冷读保持 105 XP、level 3 和两道新题证据。精确 HEAD 已获授权并验证可逆向还原基准。原仓维护者按已给授权合并并发版，Round 2 继续等生产复验。',
    timeline: [
      { date: '2026-11-26', sha: '8ee5538', title: '首个可玩版', state: '首版取样', kind: 'wait', note: 'Lumen Lab 剧情、NPC、扫描和星座组成完整首章。计分证据与键盘可达性不足。' },
      { date: '2026-11-26', sha: '732a4e4', title: '早期同格式存档样本', state: '旧档来源', kind: 'wait', note: '在该版本采集的真实旧存档用于后续单题重答以及已迁移存档复测。' },
      { date: '2026-11-27', sha: '097449e', title: 'Round 1 · PR #1 合并', state: '当前生产', kind: 'wait', note: '实操完成、tier 学习证据、试次快照和可达性有提升，独立体验仍发现只用键盘无法识别目镜结构。' },
      { date: '2026-11-29', sha: '3725b02', title: 'Round 1.1 · PR #2 一审', state: '独立退回', kind: 'hold', note: '首章键盘已可走通。旧档重答可误升掌握，Pondweed 反馈与读数矛盾，棱镜答题可误计实操。' },
      { date: '2026-11-29', sha: 'bd13dfe', title: 'Round 1.1 · PR #2 二审', state: '独立退回', kind: 'hold', note: '光合和棱镜通过。更早存档直接升级或已迁移的记录，仍可把继承占位证据与同题计为两项。' },
      { date: '2026-11-30', sha: 'c77b540', title: 'Round 1.1 · PR #2 三审', state: '准合并', kind: 'pass', note: 'Round 1 与更早旧档直接及已迁移均保持 practised，旧奖励保留。不同题可以升 mastery。Pondweed 和 Prism 负例通过。' },
      { date: '2026-12-05', sha: 'c77b540', url: catalystRepo + '/pull/2', title: 'Round 1.1 · 合并前键盘复验', state: '独立退回', kind: 'hold', note: '浏览器 6/8。焦点在密度数值题输入框时 Esc 留在测验，Tab 到 Check 后 Esc 可关闭。两条旧档回归受阻。Agent 2 修复并提交新 HEAD。' },
      { date: '2026-12-05', sha: 'a1475f4', url: catalystRepo + '/pull/2', title: 'Round 1.1 · Esc 修复复验', state: '候选通过', kind: 'pass', note: '数字框 Esc 关闭当前测验并恢复 Codex 的练习按钮。旧档重答、键盘首章、窄屏和棱镜复跑均通过。待 Agent 2 合并发版。' },
      { date: '2026-12-05', sha: '99bea79', url: catalystRepo + '/commit/99bea7968d2f5103108e8ac4cc49712c20448aee', title: 'Round 1.1 · 生产复验', state: 'Round 2 阻断', kind: 'hold', note: '授权 HEAD 的合并和 65 个生产文件均核实。已重答的早期档连续答对两道不同现版题，XP 95 → 105 → 115，两个目标始终 level 2，刷新仍为 115 XP 和 level 2。候选与生产按同一文件树重评为 75.5。' },
      { date: '2026-12-05', sha: 'c456d74', url: catalystRepo + '/pull/3', title: 'v0002 · 旧档证据热修复', state: '原阻断通过，补修满槽旧档', kind: 'hold', note: '真实早期存档 95 → 105 → 115 XP，两个目标 level 2 → 2 → 3。合成的可达 Round 1 格式 2 满槽存档，答对两道新题并刷新后，两个目标仍只保留三项随机键。已掌握状态和 XP 均保留。' },
      { date: '2026-12-06', sha: '80615ce', url: catalystRepo + '/pull/3#issuecomment-7445704641', title: 'v0003 · 满槽旧档续修', state: '独立通过，待合并授权', kind: 'pass', note: '三类旧档在 Chrome 实际答题并刷新后均保留两道新题的稳定键。既有 Mastered、XP 和任务完好。315 个单测与 11 项浏览器回归通过。' },
    ],
    checks: [
      'GitHub PR #2 的已授权 HEAD a1475f4 是 main 99bea79 的第二父提交，两者 Git 文件树相同。Vercel 对 99bea79 的部署检查成功，65 个构建文件与正式域名逐字节一致。',
      '正式域名的 9 条项目浏览器回归全过。三种直接或早期写回的旧档重复同题保持 level 2，正常答题 XP 与任务保留。全键盘完成 Lumen Lab 首章并交任务。',
      '在 10 cm、25 °C，使用固定测量噪声的两种顺序均读到 Medium 42、High 61 气泡/分钟，反馈相同且说明高 CO₂ 时光照限制。12 cm 干扰与 35 °C 干扰均未计为有效对照，恢复相同条件后通过。',
      '实际棱镜的答案和选色不会增加动手证据。白光与红光操作后才增加实操，刷新保留结果。数值题 Esc 只关练习、恢复 Codex 焦点，85 XP、等级与证据保持。390×844 模拟触控的目镜和星座通过。',
      '补测生产上的 preRound1RepeatedInRound1。24 g / 10 cm³ 答 2.4，另一道 270 g / 20 cm³ 答 13.5，反馈均正确。三个旧／新证据槽被占后，新题键未保存，两个目标刷新后仍为 Practised，任务保持且 XP 为 115。对照的普通旧档可达到 Mastered。',
      '锁定安装、116 模块构建、215 条链接和差异检查通过。单测首次与浏览器并行运行时两条 Grid 用例达到 5 秒超时，保留默认超时串行重跑为 307/307。',
      'PR #3 的范围是 state.js 的答案保留和两套测试。npm ci、单测 311/311、浏览器 10/10、构建、215 条链接及差异检查通过。真实迁移档与普通 Round 1 档分别在 115 和 105 XP 升至 level 3，两个新题键、任务及掌握级别刷新后均保留。',
      '独立 Chrome 对照把两个密度目标的旧键设为 gen-P1.4-0.11、0.22、0.33，复现 Round 1 可写出的满槽状态。正确答两道不同生成题后，从 85 到 105 XP，两个目标仍为 level 3，实际持久化的新稳定键为 0 个。此项按原指令的证据保留条款退回，未发现学习等级回退。',
      '80615ce 锁定安装、315 个单测、11 项 Chrome 回归、构建与 215 条连接检查通过。独立浏览器三类旧档均通过。满槽对照在两次答题后为 105 XP，两项目标保持 level 3，分别保留两道新题键和一条旧随机键。',
    ],
    limits: '实体触屏、无 WebGL 替代路径、整档跨标签并发及 70 条清单的教学映射待独立验证。旧档掌握修复放行前可进行非计分体验。',
    links: [
      { name: 'Round 1 发布 PR', url: catalystRepo + '/pull/1' },
      { name: 'Round 1.1 合并 PR', url: catalystRepo + '/pull/2' },
      { name: '旧档证据热修复 PR #3', url: catalystRepo + '/pull/3' },
      { name: '生产 Vercel 部署', url: 'https://vercel.com/mkey1588-glitchs-projects/igcse-science/DpThJooKd1gEMtU4nSPpeMUzcmRE' },
      { name: '旧档证据保留代码', url: catalystRepo + '/blob/99bea7968d2f5103108e8ac4cc49712c20448aee/src/core/state.js#L149' },
      { name: '实操证据映射', url: catalystRepo + '/blob/c77b54042f8d743ec3d042223d1e7d2b48bb0c64/src/lab/practical.js' },
    ],
  },
  {
    id: 'veridia', name: 'SYNAPSE · Veridia', short: 'SYNAPSE', agent: 'Agent 3 · Antigravity / Orchestrator Gemini 4 Carbon High',
    repo: 'mkey1588-glitch/IGCSE_Science_OrchCarbonHigh', liveUrl: 'https://igcse-science-orchcarbonhigh.vercel.app/',
    description: '用多区域 3D 岛屿和跨学科危机，把实验读数变成要引用的决策证据。',
    first: {
      sha: 'd50dc4c0d5edddea60b5204a4611f3a513f1b6b8', scores: [6, 6, 4, 4, 7, 8, 7],
      why: ['B06 等实验可测，但跨组件读数和指示剂存在科学误差。', '部分阈值阻止无效提交，尚无严格的两试次引用约束。', '通过整份快照存档，标签页写入可覆盖。', '岛屿导航和部分实验依赖 3D 与鼠标。', '三科课程和综合危机形成学习架构。', '岛屿与跨区知识图谱有可辨识体验。', '有课程数据审计，缺少跨标签、旧档与评分边界验证。'],
    },
    live: veridiaLive,
    candidate: { ...veridiaLive, sha: 'bc6375bfe7f6a8f62eaf7b0142b5c5ec88a817ac', label: '非计分演练讲义候选', gateBadge: '独立复验通过，待正式签核', kind: 'wait' },
    promptTitle: 'Round 2 · SYN-C3 Classroom Pilot Readiness',
    release: { merge: 'bc6375b 已独立复验并获授权，待无作者冲突的适格评审者正式签核，再由原仓维护者合并', deploy: '08fc53b 已上线，两轮技术复跑通过。早期 XP 分歧待对齐', pilot: '计分待独立签核、授课教师批准、实体设备与辅助技术验证' },
    releaseSummary: '08fc53b 生产入口与精确构建一致。新档独立按讲义复验两组读数、错引拒绝、正例通过、窄屏与 0 XP 冷刷新。AntiJ 的同账号证据作为技术复现保留。正式签核由有该游戏仓库权限且无作者冲突的评审者提交。早期 XP 分歧的原始失败记录待补。',
    timeline: [
      { date: '2026-11-29', sha: 'd50dc4c', title: '首个可玩版', state: '首版取样', kind: 'wait', note: '跨学科危机和地图可玩，初次存档、科学读数和低图形路线不足。' },
      { date: '2026-11-29', sha: 'cd00e45', title: '公开 v2 · 内容和美术', state: '历史提交', kind: 'wait', note: '增强材质、器材细节、课程数据和岛屿。尚未修正核心存档门槛。' },
      { date: '2026-11-29', sha: '364b062', title: '公开 v2 · 海岸更新', state: '历史生产', kind: 'wait', note: '完成海岸与地标布局抛光。该版没有后续计分和并发修复。' },
      { date: '2026-11-30', sha: '2a1a925', title: 'PR #1 · 首次独立退回', state: '独立退回', kind: 'hold', note: '旧版隔离、模型与课堂操作有改善，但同底稿写不同事件仍可失去已确认进度。' },
      { date: '2026-11-30', sha: 'debda2a', title: 'PR #1 · 第二次独立退回', state: '独立退回', kind: 'hold', note: '并发正常写入已修。强制两次写入失败后 Retry Save 只留一个地标，40 XP 而非应得 80 XP。' },
      { date: '2026-11-30', sha: '4bb98d9', title: 'PR #1 · 并发存档', state: '准先合并', kind: 'pass', note: '实测两个顺序各得 80 XP。注入两次失败后可重试保留两项。重试期间新失败也被保留，最终四个地标及 160 XP。' },
      { date: '2026-11-30', sha: 'ce4dd14', url: veridiaRepo + '/pull/2', title: 'PR #2 · 首次独立退回', state: '独立退回', kind: 'hold', note: '错引仍可能计分，过期试次没有完整拒绝，物理模型与讲义不一致。' },
      { date: '2026-11-30', sha: '372d6c2', url: veridiaRepo + '/pull/2', title: 'PR #2 · 第二次独立退回', state: '独立退回', kind: 'hold', note: '旧试次拒绝已见效，但一句话对调数值仍获 300 XP，正例被拒，并且 16 kW 预热超过约 9.54 kW 上限。' },
      { date: '2026-11-30', sha: '9490ef5', title: 'PR #2 · SYN-C3 v2.0', state: '通过独立复跑', kind: 'pass', note: '错引被拒，旧试次 0 XP，80% 新版本成功并且重复只记一笔 300 XP。模型和讲义采用 8 kW 回收参数。' },
      { date: '2026-12-02', sha: '08fc53b', title: 'Round 2 · 合并后生产复验', state: '生产通过', kind: 'pass', note: 'GitHub 记录 PR #1 先于 PR #2 合并。生产主脚本与 08fc53b 重建结果逐字节一致，两轮浏览器回归通过。' },
      { date: '2026-12-02', sha: 'bc6375b', url: veridiaRepo + '/pull/3', title: 'PR #3 · 非计分演练讲义', state: '准合并', kind: 'pass', note: '父提交为 08fc53b，仅追加 45 行。全新 Chrome 存档复跑 20% 和 60% 正反例及键盘窄屏，刷新仍为 0 XP、无已完成或已接受实操证据。' },
      { date: '2026-12-02', sha: '08fc53b', url: antiJProduction, title: 'AntiJ · 生产 XP 技术复现', state: '通过，早期分歧待对齐', kind: 'wait', note: '两轮首次退出码均为 0。本地同源旧版夹具刷新保留 80 XP。线上教师预览保留 120 XP，过期提交新增 0 XP，正确提交双标签均为 420 XP。早期原始失败记录待补。' },
      { date: '2026-12-02', sha: 'bc6375b', url: antiJSynapse, title: 'AntiJ · 非计分讲义技术复现', state: '通过，待独立签核', kind: 'wait', note: '错引 48.8 /min 被拒，修正为 12.2 /min 后验证通过。刷新后 0 XP、0/13，计分证据集合为空。审查证据与 PR 作者账号相同。' },
      { date: '2026-12-10', sha: 'bc6375b', url: veridiaRepo + '/pull/3', title: 'PR #3 · 新档独立复验', state: '技术通过，待正式签核', kind: 'wait', note: '只追加 45 行讲义。生产 20% 的 12.2 /min 与 60% 的 48.8 /min 一致。错引被拒，修正后两行绑定。390×844 无溢出，Esc 恢复焦点，刷新为 0 XP、0/13、无计分证据。' },
    ],
    checks: [
      '4bb98d9 复跑构建、课程脚本和 Chrome Round 1 套件。实测顺序、双失败、重试中新增失败、同源旧标签页、C07 / B06 和键盘。HTTP 预览缺默认图标导致资源日志 404，功能断言均通过。',
      '9490ef5 的 Git 祖先含 4bb98d9。构建及课程回归通过。Chrome 在两个标签页中拒绝换引和过期试次（新增 0 XP），最新 80% 试次完成并获一次 300 XP，总 XP 420。',
      'C07 pH 7 无色、同条件终点读数和曲线配合。SYN-C3 144 L/h 清水算得显热上限约 9.54 kW，内部预热 8.00 kW。凝汽 46.90 = 8.00 + 38.90 kW，蒸馏毛负荷 58.00、扣回收后 50.00。读数和讲义采用同一 v2.0 校准，盐度为 0.04 / 0.12 / 0.24 g/L。',
      '在生产 08fc53b 重跑两轮 Chrome 验证。两次并发地标写入均为 80 XP，重试期间追加操作后的冷读为 160 XP。SYN-C3 过期提交为 0 XP，80% 最新试次成功后两标签均为 420 XP，重复提交无新增奖励。',
      '补充复跑以 08fc53b 和生产指纹 72582181 锁定目标。Chrome 158 中两轮通过。Round 1 旧版静音后刷新保留 80 XP 用的是本地同源夹具。Round 2 生产教师预览保留原有 120 XP。Round 1 记录的资源 404 告警保留在测试日志。',
      'bc6375b 在锁定依赖下通过课程校验、构建和差异检查，生产入口字节与本地构建一致。新档按讲义验证错填 A 行 48.8 /min 被拒，改为 12.2 /min 可完成预览。刷新仍 0 XP、0/13，390×844 无页面或弹窗横向溢出，Escape 恢复焦点。Round 2 正常计分、旧档、去重和过期保护复跑通过。',
      'AntiJ 使用隔离 Chrome 158 复跑了 08fc53b 的两轮浏览器脚本。总控复核线上入口指纹 72582181。AntiJ 的 GitHub 账号与实现 PR 作者相同，试跑记录归为技术复现。早期 80 XP 和 120 XP 报告缺原始日志，结果待对齐。',
      '总控核对 bc6375b 仅追加 45 行教师演练说明。AntiJ 复跑 20% / 60% 对照、错引拒分、窄屏和焦点恢复。刷新后保存的数据为 0 XP、无已完成危机，已接受计分证据集合为空。',
    ],
    limits: '已复验 Chrome 键盘与窄屏模拟，以及生产环境的非计分演练。授课教师签核、课堂实体设备与外部读屏软件待验证。',
    links: [
      { name: '并发存档 PR #1', url: veridiaRepo + '/pull/1' },
      { name: 'AntiJ 生产 XP 技术复现', url: antiJProduction },
      { name: 'AntiJ 非计分讲义技术复现', url: antiJSynapse },
      { name: '计分和物理模型 PR #2', url: veridiaRepo + '/pull/2' },
      { name: '非计分演练讲义 PR #3', url: veridiaRepo + '/pull/3' },
      { name: 'SYN-C3 v2.0 热量模型', url: veridiaRepo + '/blob/08fc53b388054fcca8a5bd81aa6d8f606cf63131/src/simulation/synC3Model.ts' },
      { name: 'SYN-C3 教师讲义', url: veridiaRepo + '/blob/08fc53b388054fcca8a5bd81aa6d8f606cf63131/docs/SYN-C3-Teacher-Run-Sheet.md' },
    ],
  },
  {
    id: 'bay', name: 'Veridian Bay', short: 'Veridian Bay', agent: 'Agent 4 · Antigravity / Gemini 4 Carbon High',
    repo: 'mkey1588-glitch/IGCSE_Science_4CarbonHigh', liveUrl: 'https://igcse-science-4carbonhigh.vercel.app/',
    description: '六个地区围绕实验、阶梯式任务和 Synapse Weaver 组织，侧重自由探索和章节推进。',
    first: {
      sha: 'a2ba05dc7275c8ab660dea0a1445a2bebb7b1987', scores: [5, 3, 3, 3, 7, 8, 5],
      why: ['能测光合等读数，但 13 气泡/分钟可通过门槛。', 'C3 零操作和超出条件的 B6 仍可获奖。', '旧音量标签页能覆盖 75 XP。', 'Tab 被快捷键捕获，无 WebGL 路线不可用。', '47 个单元和三科知识连接。', '六地区和可视化星座适合探索。', '首版缺针对课堂的实操、跨标签和退化路线回归。'],
    },
    live: {
      sha: 'b4819f651d6396028563fc0350674cde1276ea40', label: '首版同等生产行为',
      scores: [5, 3, 3, 3, 7, 8, 5], asset: '/assets/index-BLVrEjza.js',
      digest: '926d4eb6eb86eee8734059d600187fcb0acc7e04352b834b8ee3ac6011d8b2e7',
      why: ['生产指纹仍是首版行为。', 'B6 与 C3 真实实操修复尚未上线。', '生产版仍可被过期整档更新覆盖。', '修复 Tab 和非 WebGL 工作台在 PR。', '课纲内容与首版相同。', '保留原版 3D 六地区和 Weaver。', '仅添忽略规则，既有回归范围不变。'],
    },
    candidate: {
      sha: bayResetGuard, label: 'Round 1.1 · PR #1 重置续修',
      gateBadge: '重置复验通过，待维护者合并', kind: 'pass', scores: [7, 7, 7, 7, 7, 8, 8],
      why: ['B6 读数与边界相符，C3 反应数据和针对性观察通过。', '不合格 B6、未操作 C3 均拒绝，合格各得 75 XP。', '两项不同实操交错保留 150 XP。重置前挂起的 B6 在两种顺序下都无法抹掉重置后已确认的 B6 和 75 XP。', 'Chrome 窄屏、Tab 入口、无 WebGL 工作台实测可用。', '47 单元，题目 tier 标签修正。', '保留六地区任务和 Weaver 交互。', '锁定安装、构建和 24 项测试通过。独立 Chrome 四个受控双标签顺序通过，含原同项奖励重置反例。'],
    },
    promptTitle: 'Round 1.1 · Preserve Post-Reset Rewards',
    release: { merge: '80f825b 独立复验通过并已获授权，待原仓维护者合并', deploy: '生产为 b4819f6。候选待发版和真实生产重置复验', pilot: '计分试点等线上验收与授课教师检查' },
    releaseSummary: 'Agent 4 领取 v0002，更新游戏 PR #1。总控复验两种旧 B6 写入与有效新 B6 的先后顺序，两个标签页和冷读均保留新 B6 与 75 XP。普通 B6/C3 两种先后依然为 150 XP。精确候选已获授权，等待原仓维护者执行合并和发版。',
    timeline: [
      { date: '2026-11-30', sha: 'a2ba05d', title: '首个可玩版', state: '首版取样', kind: 'wait', note: '六个地区与课程星座已经可玩。B6、C3 假阳性，键盘与存档存在阻断。' },
      { date: '2026-11-30', sha: 'b4819f6', title: '当前生产', state: '行为同首版', kind: 'wait', note: '只有仓库忽略项变动，线上仍显示首版计分与可达性行为。' },
      { date: '2026-11-30', sha: 'f939d59', title: 'Round 1 · PR #1', state: '独立退回', kind: 'hold', note: '顺序合并通过。两个操作读同一底稿、交错提交时均确认奖励，重新打开只保留 B6 和 75 / 150 XP。' },
      { date: '2026-12-02', sha: '8eb0f44', title: 'Round 1.1 · PR #1 复验', state: '独立退回', kind: 'hold', note: 'B6/C3 两种交错顺序均冷读 150 XP。重置后再确认 B6 为 75 XP，释放重置前的 B6 写入后，冷读回到 0 XP。' },
      { date: '2026-12-06', sha: '80f825b', url: bayRepo + '/pull/1#issuecomment-7444526273', title: 'v0002 · 跨重置存档复验', state: '独立通过，待合并授权', kind: 'pass', note: '两种跨重置交错与两种同底稿普通交错通过。世代 1 冷读仅有 B6 和 75 XP。失效前写入单独释放时为 0 XP。24 项测试通过。' },
    ],
    checks: [
      'f939d59 构建和 11 个测试通过。独立 Chrome 390×844 加 --disable-webgl，Tab 正常落到 Enter，替代工作台可用。',
      'B6 在 30 cm、660 nm、0.01% CO₂ 为 13 bubbles/min，0 XP。升至 0.10% 为 120 bubbles/min，+75 XP。C3 默认零奖励，选正确操作与 48 dm³ O₂ 证据才 +75。顺序完成刷新合计 150 XP。',
      '独立存档注入同底稿读写交错：A 读取旧底稿快照时让 B 的 C3 先完成写回，再返回 A 的旧快照继续 B6。两笔确认后立即创建全新 store，重读只有 B6 和 75 XP。验的是实际 store API，未模拟浏览器渲染器调度。',
      '上轮 8eb0f44 构建和 19 项测试通过。隔离 Chrome 双标签页用候选内置的 QA 暂停控制定序。B6 与 C3 依次交换暂停顺序，第三标签页均读到 150 XP。先保存 C3，暂停旧 B6，另一标签页重置并重新确认 B6 为 75 XP。释放旧写入后第三标签页在新档世代读到 0 XP 和空实操记录。',
      '80f825b 锁定安装、24 项测试、构建和差异检查通过。持久层用储存适配器覆盖旧档和失败重试。总控用真实 Chrome 标签及候选的暂停控制复验，先重置后旧写入单独释放为 0 XP，合法新 B6 为 75 XP，旧标签页音效切换不影响奖励。两种普通交错冷读 150 XP。',
    ],
    limits: '用 Chrome 与候选的测试控制确定写入顺序。实体设备课堂和自然碰撞频率待验证。',
    links: [
      { name: 'Round 1 候选 PR #1', url: bayRepo + '/pull/1' },
      { name: '候选持久化实现', url: bayRepo + '/blob/' + bayResetGuard + '/src/store/persistence.ts' },
      { name: '项目存档回归', url: bayRepo + '/blob/' + bayResetGuard + '/src/__tests__/round1_1_durability.test.tsx' },
    ],
  },
  {
    id: 'solara', name: 'Solara Isle', short: 'Solara Isle', agent: 'Agent 5 · Antigravity / Gemini 4 Neon ExtraHigh',
    repo: 'mkey1588-glitch/IGCSE_Science_4NeonExtra', liveUrl: 'https://igcse-science-4neonextra.vercel.app/',
    description: '由 BioDome、协同网络和岛屿探索引导学习，Round 1 已带来独立的蒸腾实验。',
    first: {
      sha: '920c44d97b4753e28c111e2da71452c026112bf4', scores: [5, 4, 4, 4, 7, 8, 5],
      why: ['B6 标定正常，但 B8 复用光合模型。', '可通过光合控制领取 B8 的 120 XP。', 'v1 可保存单标签，旧标签页可覆盖进度。', '390 px 仍有入口可见性和无 WebGL 路线缺口。', '三科岛屿课纲有可读目录和联系。', '探险岛、BioDome 和协同网络成立。', '首版缺 B8、旧档证据和可达性回归。'],
    },
    live: solaraLive,
    candidate: {
      ...solaraLive, sha: solaraResetIdentity, label: 'Round 1.2 · 重置归属 PR #3', gateBadge: '独立复验通过，待维护者合并', kind: 'pass',
      scores: [7, 7, 8, 8, 7, 8, 8],
      asset: '/assets/index-Ci3q7mfq.js',
      digest: '78718f5b737710082cacb74a8afb9ee9c50cffcf89fc464be8d12d19c4631564',
      why: [
        ...solaraLive.why.slice(0, 2),
        '真实双标签验证待保存操作按重置身份归属。旧 B3 被丢弃，冷刷新保留原 token、B6 和 120 XP。本人重置成功时 B3 正常得 120 XP，新档重做可合法达到 240 XP。',
        ...solaraLive.why.slice(3, 6),
        '锁定安装、类型检查、构建、22 项单测、9 组项目浏览器回归通过。独立 Chrome 复验重置归属、去重和冷刷新。',
      ],
    },
    promptTitle: 'Round 1.2 · Keep Queued Labs Within Their Reset Boundary',
    release: { merge: 'b8bbb2d 独立复验通过并已获授权，待原仓维护者合并', deploy: '生产为 d6d959c。发版后独立比对入口指纹并复验重置与计分', pilot: '等待生产复验及授课教师核验学校设备并决定是否计分' },
    releaseSummary: 'Agent 5 定时领取 solara:v0004 并交付同一游戏 PR #3。独立复验确认旧挂起 B3 被丢弃，冷刷新仍是同一重置 token、B6 和 120 XP。自己的重置成功时 B3 得 120 XP 一次。重置后重新完成 B3 也只加 120 XP。候选 72 → 75，生产仍为 72。',
    timeline: [
      { date: '2026-11-30', sha: '920c44d', title: '首个可玩版', state: '首版取样', kind: 'wait', note: 'B6 标定 55 / 73 正常，B8 仍进入光合装置，能错误授 120 XP。' },
      { date: '2026-11-30', sha: '4dbbd40', title: 'Round 1 · PR #1', state: '已合并', kind: 'wait', note: '独立泡泡式蒸腾计、实验证据、v2 进度、键盘与低图形路径。' },
      { date: '2026-11-30', sha: '19a118d', title: 'Round 1 · 正式版', state: '生产功能复验通过', kind: 'pass', note: '本地构建与线上主脚本逐字节一致。线上 Chrome 的蒸腾、旧档、键盘、390×844、3D 和无 WebGL 六组回归通过。' },
      { date: '2026-12-01', sha: '19a118d', title: 'Round 1 · 同底稿交错补测', state: '拦计分试点', kind: 'hold', note: '两次合法的存档边界调用各确认 120 XP。以同一时间戳交错读写后新开 store 只保留 B6 和 120 XP，另一 B3 奖励消失。' },
      { date: '2026-12-02', sha: 'd6d959c', title: 'Round 1.1 · PR #2 生产复验', state: '拦计分试点', kind: 'hold', note: '真实 Chrome 双标签定序，两项实操交错后均保留。另测常规页面操作，成功重置到 0 XP，旧标签页仅切换音效后冷读恢复 q1 和 450 XP，三个实操仍为空。' },
      { date: '2026-12-06', sha: '43c7d9d', url: solaraRepo + '/pull/3', title: 'v0002 · 重置边界独立复验', state: '退回，旧重试清除新进度', kind: 'hold', note: 'A 旧重置失败时 B 成功重置并重新完成 B6，冷读 120 XP。A 恢复后点 Retry Save，冷读进入世代 2 且为 0 XP。若 A 已写入边界但最后一步失败，同一 token 重试也擦除新 B6。' },
      { date: '2026-12-07', sha: '325872b', url: solaraRepo + '/pull/3#issuecomment-7455258647', title: 'v0003 · 已挂起实验的边界复验', state: '退回，旧实验跨重置计分', kind: 'hold', note: '两种重置重试和新主动重置均通过。另一页确认新档后，旧失败重置关联的 B3 仍会在世代 1 同一 token 下计分。冷读出现 B3 与 B6 共 240 XP，期望仅 B6 和 120 XP。' },
      { date: '2026-12-07', sha: 'b8bbb2d', url: solaraRepo + '/pull/3#issuecomment-7468559858', title: 'v0004 · 重置归属独立复验', state: '候选通过', kind: 'pass', note: '旧挂起 B3 被丢弃，冷读保留同一 token、B6 和 120 XP。仅自己的重置成功才保存旧挂起 B3。新做 B3 合法加分，重复和刷新均不再计分。' },
    ],
    checks: [
      '19a118d 构建、11 个单测通过。生产主脚本同本地逐字节一致，生产 Chrome 套件六组通过。',
      'B8 样本的毛细管迁移率为基线 11.8 mm/min、风强 17.6 mm/min、湿度升高 4.4 mm/min。B6 在 28 °C、0.15% CO₂ 的 30 / 100 光强分别为 55 / 73 bubbles/min。',
      '独立存档交错调用实际 ProgressStoreController。两个操作保持相同时间戳，A 拿到旧快照前让 B 的 B3 成功写入。两次各确认 120 XP，新进程只读到 B6 和 120 XP。这是确定性存档适配器检查，生产浏览器正常顺序仍通过。',
      'd6d959c 构建、14 个单测通过，生产主脚本与该提交重建结果逐字节一致。生产 Chrome 套件六组通过，两组强制交错在新标签页各保留 240 XP，并保留 B8 记录。故障状态为 0 确认 XP，恢复后为 240 XP。',
      '43c7d9d 的类型检查、18 个单测、生产构建、差异检查及 7 组浏览器回归通过。原 810 XP 重置为 0 XP，旧标签页切换音效后仍为 0 XP。总控在真实 Chrome 标签中用单键可控故障触发 Reset Pending。单次失败后的正常重试清为世代 1 和 0 XP。另一页已重置或同一标记已落盘时，重试前后的冷读都从世代 1、B6、120 XP 回到世代 2、空记录、0 XP。',
      '另测生产普通操作，无需人工暂停写入。做完 B3、B6、B8 和 q1，开两个标签页共有 810 XP。A 点击 Reset progress 后为 0 XP，B 只切换音效，新开 C 只显示 q1 和 450 XP，三个实验均无记录。',
      '325872b 锁定安装、类型检查、20 个单测、构建、差异检查及 8 组项目浏览器回归通过。真实 Chrome 双标签每次只对 A 一个键阻断写入。旧请求被替代和同一标记已提交两例，重试后都保留世代 1 同一 token、B6 与 120 XP；新主动重置仍能开启世代 2。',
      '同一受控浏览器中，A 重置未提交时排队 B3，B 成功另建世代 1 并保存 B6。A 重试后冷读包含 B3、B6 和 240 XP。对照中 B 不重置，A 自己的边界成功提交时仅 B3 得 120 XP。',
      'b8bbb2d 在独立 Chrome 158.0.8127.108、390×844 无 WebGL 下用双标签和冷读交叉核验。只阻断 A 一个存档键。A 重试丢弃旧 B3，显示 Pending Work Discarded。它自己的重置成功时只保留 B3 和 120 XP，显示 Progress Saved。重置后重做 B3 会累计到 240 XP 一次。以前两种重试、明确的新重置、冷刷新和重复操作通过。',
    ],
    limits: '未检查每个旧实验的评分与方程。自然跨标签竞争频率与实体触屏表现仍待验证。',
    links: [
      { name: '已合并 Round 1 PR #1', url: solaraRepo + '/pull/1' },
      { name: 'Round 1.1 存档 PR #2', url: solaraRepo + '/pull/2' },
      { name: 'Round 1.1 浏览器回归', url: solaraRepo + '/blob/d6d959cbaf55e7405c2ec08cc14701f9d3b6816a/tests/e2e/round1.spec.mjs' },
      { name: '重置修复游戏 PR #3', url: solaraRepo + '/pull/3' },
      { name: '候选挂起操作边界', url: solaraRepo + '/blob/' + solaraRetryQueue + '/src/state/progressStore.ts#L1170' },
      { name: '开发者 v0003 交付', url: solaraRepo + '/pull/3#issuecomment-7455258647' },
      { name: '开发者 v0004 交付', url: solaraRepo + '/pull/3#issuecomment-7468559858' },
      { name: '候选重置归属回归', url: solaraRepo + '/blob/' + solaraResetIdentity + '/tests/e2e/round1.spec.mjs' },
      { name: 'v0004 定时领取回执', url: antiJIssue + '#issuecomment-7433729582' },
      { name: '生产存档实现', url: solaraRepo + '/blob/d6d959cbaf55e7405c2ec08cc14701f9d3b6816a/src/state/progressStore.ts' },
    ],
  },
];
