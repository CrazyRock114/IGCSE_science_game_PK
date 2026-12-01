# IGCSE Science Lab

五个独立 IGCSE 科学游戏的版本横评展示。首版、生产与候选分开计量，保留独立验收记录和可转发的英文迭代任务。

## 本地使用

```sh
node scripts/check.mjs
python3 -m http.server 8080 --directory public
```

打开 [首页](http://localhost:8080/) 或 [完整报告](http://localhost:8080/report.html)。报告可打印为 PDF，或导出评分和验收 CSV。提示词还可在 `public/prompts/` 中读取。

## 持续追踪

- 在 `public/review-data.mjs` 保留首版 SHA，更新生产指纹、最新候选、与七项依据。生产权重与候选权重相同。
- 向项目的演进记录追加独立验收结果。区分浏览器、确定性存档测试、作者验证和生产上线状态。
- 复跑一致的正反例后更新验收结论和快照日期，同时更新对应英文提示词与已核准的分数断言。
- `vercel.json` 将 `public/` 配置为静态输出，无需安装依赖或执行构建。

五个作品独立运行在各自生产域名。入口图是对应生产站画面，首页背景素材来自 [FIELDWORK 的 Outpost](https://github.com/CrazyRock114/IGCSE_science_game/blob/44a1eda3ea9799d5df6f90592a56778c1c14ff98/assets/outpost.webp)。
