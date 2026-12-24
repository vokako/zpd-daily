# ZPD Daily

Kiro Crew 的每日学习卡片 app。定时 agent 按你的学习画像，每批推几张卡片（设置里 1-8 张，默认 3 张）：每张卡直接写出原文里对你是新的要点、例子和与工作的关系，不用打开原文。

## 安装

```bash
kirocrew app install https://github.com/vokako/zpd-daily.git
```

`ui/dist/index.mjs` 已经构建好，不需要 Node。改了 `ui/src/App.tsx` 才要在 `ui/` 下运行 `npm install && npm run build`。

更新：`git -C <安装时打印的目录> pull`，然后 `kirocrew app update zpd-daily`，或在 app 页面按 Update。

然后在 Kiro Crew 里：

1. 打开 App Store 的 Library，启用 ZPD Daily，并在 app 详情页批准它申请的权限（定时任务、学习对话）。
2. 打开 ZPD Daily，点「生成第一批」。不用先填任何设置：定时 agent 会从你的 Kiro Crew memory 和过往对话建立学习画像，再给出第一批卡片。
3. 想调整时去「设置」：推送时间、每批张数、探索档位、界面语言，以及「关于你」（都可以不填）。

界面支持中文和英文，默认跟随 Kiro Crew 的界面语言，也可以在「设置」里固定。

## 用法

- 卡片上点「已读」「有用」「不感兴趣」。「有用」的主题以后会接着讲；「不感兴趣」记为一次推荐失败，agent 会避开同类内容。
- 看完还想要，点「再来一批」。
- 「问这张卡」把卡片发到专用学习对话，回答按你的画像调深浅。
- 「历史」里能回看所有卡片和阅读记录；「我的画像」里能看到每次画像更新改了什么。

## 探索档位

| 档位 | 探索卡片占比 | 新主题至少占比 | 每批 3 张时 |
|---|---|---|---|
| 0 完全利用 | 0 | 0 | 3 张本职 |
| 1 以利用为主 | 1/3 | 0 | 2 本职 + 1 探索 |
| 2 利用多于探索 | 1/3 | 1/3 | 2 本职 + 1 探索，1 张新主题 |
| 3 探索多于利用（默认） | 2/3 | 2/3 | 1 本职 + 2 探索，2 张新主题 |
| 4 以探索为主 | 2/3 | 全部 | 1 本职 + 2 探索，全是新主题 |
| 5 完全探索 | 全部 | 全部 | 3 张探索，全是新主题 |

## 画像和「关于你」会自己建立、自己更新

每次运行（定时或「再来一批」），agent 先按 Kiro Crew 的历史（memory、过往对话）、阅读记录、学习对话和你的笔记目录更新画像，也会改「关于你」：工作描述、本职领域和关键词、想去的方向、搜索词。每条改动都带来源，记在「我的画像」的更新记录里。你手动改过的字段，agent 14 天内不动。

## 经典理论

除了最近的资讯，每批里还有经典理论卡片（默认 1 张，设置里 0-3 张）：其他学科里经过时间检验的理论、模型或定律，例如 Goodhart 定律、认知负荷理论、Little 定律。学科轮换，不重复推同一个理论；agent 读原始论文或可靠的百科、教材后再写，并说明它能怎样改变你工作里的一个判断。

## 内容来源

- 本职卡片：[AIHOT](https://aihot.news) 的中文 AI 资讯（按「新闻搜索词」搜索），以及定时 agent 自己用 web_search 找的资料。
- 探索卡片：arXiv、Hugging Face daily papers 和一组公开的技术、研究、产品、经济、学习科学博客，偏 AI 和软件方向。完整列表见 `scripts/refresh.py` 的 `EXPLORE_FEEDS`，可以按需要改。
- 可选：在 `data/settings.json` 里写 `aws_filter`（正则），会加入 AWS What's New 里匹配的条目。

## 文件

- `agents/zpd-daily-curator.json`：定时 agent。只能运行 `scripts/refresh.py`、只写数据目录下的 `work/`。
- `scripts/REFRESH_PROMPT.md`：定时 agent 每次照做的步骤。
- `scripts/refresh.py`：抓候选、校验卡片、更新画像，不含 LLM。
- `backend/server.py`：页面后端，只监听 127.0.0.1。
- 数据在 app 自己的数据目录（`~/.kiro/crew/apps/zpd-daily/data/`），升级时保留。

测试：`python3 -m unittest discover -s tests`

## 许可证

MIT
