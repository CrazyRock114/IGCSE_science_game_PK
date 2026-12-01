# IGCSE Science Lab

五个独立 IGCSE 科学游戏的版本横评展示。首版、生产与候选分开计量，保留独立验收记录和可转发的英文迭代任务。

## 本地使用

```sh
node scripts/check.mjs
python3 -m http.server 8080 --directory public
```

打开 [首页](http://localhost:8080/)、[完整报告](http://localhost:8080/report.html) 或 [历史评分趋势](http://localhost:8080/history.html)。报告可打印为 PDF，评分、验收和历史快照均可导出 CSV。提示词还可在 `public/prompts/` 中读取。

## 持续追踪

- 在 `public/review-data.mjs` 保留首版 SHA，更新生产指纹、最新候选、与七项依据。生产权重与候选权重相同。
- 向项目的演进记录追加独立验收结果。区分浏览器、确定性存档测试、作者验证和生产上线状态。
- 复跑一致的正反例后更新当前验收结论、快照日期和对应英文提示词。
- `vercel.json` 将 `public/` 配置为静态输出，无需安装依赖或执行构建。

## 追加复验快照

每次独立复验结束后，用东京日期追加一条快照。先更新 `public/review-data.mjs` 中已核验的信息。下面的命令保存一次候选版复验。

```sh
node scripts/append-review-snapshot.mjs YYYY-MM-DD catalyst candidate "客观复验结论与范围"
node scripts/check.mjs
```

项目标识为 `fieldwork`、`catalyst`、`veridia`、`bay`、`solara`。生产复验使用 `live`。命令默认保存当前阶段的评分 SHA。若实测的 SHA 暂无完整评分，可在结论之后传入该完整 SHA，保留评分仍对应的版本。

`public/review-history.json` 追加保存全部五个项目在当时的两阶段数据。首批归档来自 2026 年 12 月 1 日已有的完整横评。后续同日复验按追加顺序编号。首条名次和分差以首版为参照，之后以同阶段的上一条快照为参照。即便结果持平，新的独立复验也追加一条。发布失败时按原提交恢复部署，以便记录与实际复验一一对应。

五个作品独立运行在各自生产域名。入口图是对应生产站画面，首页背景素材来自 [FIELDWORK 的 Outpost](https://github.com/CrazyRock114/IGCSE_science_game/blob/44a1eda3ea9799d5df6f90592a56778c1c14ff98/assets/outpost.webp)。

## 版本化提示词

[发布与独立复核手册](docs/prompt-release.md) 说明如何将一次复验转为新的可领取版本。五个 Agent 共用 [固定清单](https://igcse-science-game-pk.vercel.app/prompts/manifest.json) 和 [全英文定时任务模板](https://igcse-science-game-pk.vercel.app/prompts/scheduled-agent.txt)。

使用本地 FIELDWORK 检出运行隔离演练。

    node scripts/check-prompt-flow.mjs /path/to/fieldwork-checkout
