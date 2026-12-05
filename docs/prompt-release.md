# 提示词发布与复核

五个项目共用 [固定发布清单](https://igcse-science-game-pk.vercel.app/prompts/manifest.json)。每个项目有独立版本号和控制修订号。版本号对应不可变的正文及元数据。暂停和撤回更新控制修订号。网站以东京时间显示时间，清单保存 UTC。原有 TXT 固定链接与版本档案一起发布。

首批 v0001 归档了现有提示词，状态为暂停领取。下一份通过复核的指令发布为 v0002。评分与验收可以先发布，当前指令继续引用原始证据及 SHA。

## 主评起草

完成复验并追加评分快照后，把英文指令写成 TXT。正文须写明完整目标 SHA、复现、改动和兼容边界、回归和放行标准。下面的命令以 FIELDWORK 的线上快照为起点。

    node scripts/prompt-release.mjs draft fieldwork /tmp/fieldwork-prompt.txt --snapshot 2026-12-01.1 --scope live --round "Round 4" --base-ref refs/heads/main --risk high --reason "Classroom scoring and release"

脚本在 review/drafts/ 生成版本文件并打印复核标记。继续现有 PR 时，把其工作分支作为 --base-ref 并加上 --target-pr NUMBER。已实测但尚未评分的 SHA 可通过 --base-sha FULL_SHA 指定，须已被快照记录。使用可重复的 --require refs/heads/BRANCH=FULL_SHA 指定前置条件。

英文正文从四行固定标识开始，依次为 `Project: <id>`、`Repository: <owner/repo>`、`Version: <vNNNN>`、`Base SHA: <full SHA>`，然后空一行。版本默认使用当前版本加一。已有草案占用该编号时，用 `--version NUMBER` 指定更高的未用版本，正式发布后按清单中的版本和修订号判断先后。

科学模型、实操评分、旧档、并发、XP、课堂放行和公用规则需要双签。展示、文案或导航等低风险改动使用 --risk low，并记录原因。一起受审的是正文、目标、风险说明、前置条件和评分依据。

## 独立复核

从展示站 main 建立提审分支，提交草案文件，PR 标题用 [Prompt review] PROJECT vNNNN。另一位有仓库写权限的 GitHub 评审者先独立跑关键正反例，再对照主评结论和指令。发现分歧时用具体复现请求修改。其他项目可继续发布。

通过时，请在 GitHub 提交正式 Approve 评审。复制脚本打印的原始标记，再附上三行实际证据。以下为格式示意。

    IGCSE-PROMPT-REVIEW fieldwork v0002 <prompt-sha256>
    Positive: <environment, steps and observed valid outcome>
    Negative: <environment, steps and observed invalid or stale outcome>
    Scope: <verified base SHA, change scope and release criteria>

发布器验证写权限、不同的评审账户、正式批准状态、精确 PR head 和草案原始字节。放行需要当前 head 的批准，仍有效的请求修改会暂停放行。草案更新后重新复核。主评与复核角色可按项目轮换。

提示词评审以 PK 草案的作者和实际分工判断独立性。独立复核会话使用游戏仓库共用账号时，应在 Scope 证据中披露关系。具备 PK 写权限、未参与起草且独立完成复验的 AntiJ 可签核提示词。游戏 PR 的独立签核按该 PR 的作者和账号关系另行判断。

## 发布、暂停与撤回

在展示站 main 的干净检出上保留原文件名，取回已核验的草案字节。高风险稿用以下命令发布。

    node scripts/prompt-release.mjs release /tmp/fieldwork-v0002.json --review-pr NUMBER
    node scripts/check.mjs

低风险稿由主评发布，省略 --review-pr。发布器复查目标分支及前置提交，再生成版本档案。通过检查后正常推送 GitHub 并通过本地 CLI 部署 Vercel。用 curl 校验公开清单和版本正文的摘要。

暂停指令使用 node scripts/prompt-release.mjs hold PROJECT "Reason"。撤回使用相同命令的 revoke。按同样流程提交并发布状态。撤回版本保留归档，更正使用更高版本。

## Agent 定时任务

将 [全英文模板](https://igcse-science-game-pk.vercel.app/prompts/scheduled-agent.txt) 粘贴到各游戏自身的定时任务。每个项目用一个持久可写的状态目录和工作树。领取租约为 30 分钟，verify 可续期。旧执行在推送和 PR 动作前重新验证租约及清单。已成功的推送按准备记录恢复，继续使用同一分支和 PR。

GitHub 的公开 main 清单用于时效校验。Vercel 与 GitHub 中对应项目的记录一致，目标仓库的分支仍在基准 SHA，正文的摘要及四行标识吻合，才能领取。`stale_feed` 表示清单版本不一致或回退，`stale_sha` 表示基准分支移动，`prompt_mismatch` 表示正文摘要或标识不符。领取和验证可匿名访问，推送和 PR 操作使用开发账号。
