"""Tests for ZPD Daily on a temp data folder seeded from tests/fixture_profile.json
(never the live files). No network.

Run: python3 -m unittest discover -s tests -v   (from the app folder)
"""
import hashlib
import hmac
import importlib
import json
import os
import shutil
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SECRET = "test-secret"
EXPLORE = ("research", "systems", "strategy", "economics", "learning", "industry", "classics")


def _draft(areas=("harness", "systems", "research"), topics=("acp-subagents", "new:分布式共识", "new:间隔重复"), salt="a"):
    """Default: level 3 = 1 zone + 2 explore, 2 new topics."""
    items = []
    for i, area in enumerate(areas):
        it = {"area": area, "topic_id": topics[i], "title": f"标题 {i}",
              "link": f"https://example.com/{salt}/{i}", "source": "Test",
              "takeaway": "一句话结论", "points": ["要点一", "要点二", "要点三"],
              "skipped": "略过：MCP 基础", "example": "原文里的数字 53%", "read_min": 12,
              "check": "自测问题？", "tags": [f"标签{i}", "共同标签"],
              "type": "knowledge", "lasting": "教材里的经典原理，几十年来一直成立"}
        if area in EXPLORE:
            it["bridge"] = "和你工作的关系"
        else:
            it["known"] = "你已经会的"
        items.append(it)
    return {"items": items}


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        shutil.copy(os.path.join(APP, "tests", "fixture_profile.json"), os.path.join(self.tmp, "profile.json"))
        os.environ["ZPD_DATA_DIR"] = self.tmp
        os.environ["KIROCREW_PROXY_SECRET"] = SECRET
        sys.path[:0] = [os.path.join(APP, "scripts"), os.path.join(APP, "backend")]
        import refresh
        import server
        self.r = importlib.reload(refresh)
        self.s = importlib.reload(server)
        self.s._sdk_verify = None  # use the documented HMAC path in tests
        self.write("settings.json", {"classic": 0})  # most tests check other rules; classics have their own test

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def write(self, name, data):
        with open(os.path.join(self.tmp, name), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)

    def commit(self, draft):
        path = os.path.join(self.tmp, "draft.json")
        self.write("draft.json", draft)
        self.r.cmd_commit(path)

    def jl(self, name):
        with open(os.path.join(self.tmp, name), encoding="utf-8") as f:
            return json.load(f)

    def prof(self):
        return self.r.migrate(self.jl("profile.json"))


class TestRefresh(Base):
    def test_commit_writes_full_cards_and_batches(self):
        self.commit(_draft())
        today = self.jl("today.json")
        self.assertEqual([it["kind"] for it in today["items"]], ["zone", "explore", "explore"])
        self.assertEqual(today["batch"], 1)
        hist = self.jl("history.json")
        self.assertEqual(len(hist), 3)
        self.assertEqual(hist[0]["points"], ["要点一", "要点二", "要点三"])  # the full card is kept
        self.assertEqual(hist[0]["example"], "原文里的数字 53%")
        # 再来一批: a second commit the same day adds a batch, nothing is dropped
        self.commit(_draft(salt="b", topics=("acp-subagents", "new:另一个", "new:第三个")))
        self.assertEqual(self.jl("today.json")["batch"], 2)
        self.assertEqual(len(self.jl("history.json")), 6)
        self.assertTrue(self.prof()["areas"]["harness"]["last_served"])

    def test_rejects_bad_drafts(self):
        prof, hist = self.prof(), []
        v = lambda d: self.r.validate(d, prof, hist, 3)  # noqa: E731
        self.assertTrue(v({"items": _draft()["items"][:2]}))               # not 3
        self.assertTrue(v(_draft(areas=("harness", "systems", "systems"))))  # 3 areas
        d = _draft(); d["items"][0]["link"] = "http://x.com"
        self.assertTrue(v(d))
        d = _draft(); d["items"][0]["topic_id"] = "nope"
        self.assertTrue(v(d))
        d = _draft(); d["items"][0]["known"] = "长" * 200
        self.assertTrue(v(d))
        d = _draft(); d["items"][0]["points"] = ["只有一条"]
        self.assertTrue(v(d))
        d = _draft(); d["items"][2].pop("bridge")
        self.assertTrue(v(d))
        d = _draft(); d["items"][0].pop("known")
        self.assertTrue(v(d))
        d = _draft(); d["items"][0]["skipped"] = "MCP 基础"
        self.assertTrue(v(d))
        d = _draft(); d["items"][0]["read_min"] = "10"
        self.assertTrue(v(d))
        self.assertEqual(v(_draft()), [])

    def test_explore_level_rules(self):
        prof, hist = self.prof(), []
        self.assertEqual([self.r.mix_target(n) for n in range(6)], [(3, 0), (2, 1), (2, 1), (1, 2), (1, 2), (0, 3)])
        zone3 = _draft(areas=("harness", "eval", "infer"), topics=("acp-subagents", "judge-models", "acp-subagents"))
        self.assertEqual(self.r.validate(zone3, prof, hist, 0), [])          # pure exploitation
        self.assertTrue(any("探索档位 3" in e for e in self.r.validate(zone3, prof, hist, 3)))
        far3 = _draft(areas=("systems", "research", "learning"), topics=("new:主题甲", "new:主题乙", "new:主题丙"))
        self.assertEqual(self.r.validate(far3, prof, hist, 5), [])           # pure exploration
        # level 4: every card a topic the profile does not hold
        self.assertTrue(any("新主题" in e for e in self.r.validate(_draft(), prof, hist, 4)))
        d = _draft(topics=("new:主题一", "new:主题二", "new:主题三"))
        self.assertEqual(self.r.validate(d, prof, hist, 4), [])
        # a new: topic that is already in the profile does not count as new
        d = _draft(topics=("acp-subagents", "new:prompt caching", "new:主题二"))
        self.assertTrue(any("新主题" in e for e in self.r.validate(d, prof, hist, 3)))
        # the level comes from settings.json when not given
        self.write("settings.json", {"classic": 0, "explore_level": 5})
        self.assertEqual(self.r.settings()["explore_level"], 5)
        self.write("settings.json", {"classic": 0, "explore_level": 9})
        self.assertEqual(self.r.settings()["explore_level"], 3)              # out of range -> default

    def test_no_repeat_of_past_links(self):
        self.commit(_draft())
        errs = self.r.validate(_draft(), self.prof(), self.jl("history.json"), 3)
        self.assertTrue(any("以前推过" in e for e in errs))

    def test_read_and_useful_feedback(self):
        self.commit(_draft())
        items = {it["topic_id"]: it for it in self.jl("today.json")["items"]}
        ev = lambda tid, kind, at: {"item_id": items[tid]["id"], "kind": kind, "at": at,  # noqa: E731
                                     "area": items[tid]["area"], "topic_id": tid, "title": items[tid]["title"]}
        self.write("feedback.json", [ev("acp-subagents", "read", "2026-12-24T09:00:00+08:00"),
                                     ev("new:分布式共识", "useful", "2026-12-24T09:01:00+08:00"),
                                     ev("new:间隔重复", "read", "2026-12-24T09:02:00+08:00")])
        prof = self.prof()
        self.r.apply_feedback(prof)
        learning = {t["id"]: t for t in prof["learning"]}
        self.assertEqual(learning["acp-subagents"]["progress"], 1)
        self.assertNotIn("acp-subagents", {t["id"] for t in prof["mastered"]})  # mastery is the agent's call
        self.assertTrue(any(t["topic"] == "分布式共识" for t in learning.values()))  # 有用 -> 正在学
        self.assertFalse(any(t["topic"] == "间隔重复" for t in learning.values()))   # 已读 alone does not add
        self.assertEqual(prof["deepen"][0]["area"], "systems")
        before = json.dumps(prof, sort_keys=True)
        self.r.apply_feedback(prof)
        self.assertEqual(before, json.dumps(prof, sort_keys=True))              # idempotent
        marks = self.r.card_marks(self.jl("feedback.json") + [ev("new:分布式共识", "unuseful", "2026-12-24T10:00:00+08:00")])
        self.assertTrue(marks[items["new:分布式共识"]["id"]].get("read"))       # 有用 implies 已读
        self.assertNotIn("useful", marks[items["new:分布式共识"]["id"]])

    def test_profile_update_and_log(self):
        patch = {"summary": "按周报更新", "changes": [
            {"op": "move", "id": "acp-subagents", "to": "mastered", "evidence": "周报 12/20：已给客户讲过"},
            {"op": "add", "band": "learning", "area": "eval", "topic": "评测集去重", "evidence": "对话 12/23"},
            {"op": "evidence", "id": "judge-models", "evidence": "读了 2 张卡"}]}
        self.write("patch.json", patch)
        self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        prof = self.prof()
        self.assertIn("acp-subagents", {t["id"] for t in prof["mastered"]})
        self.assertTrue(any(t["topic"] == "评测集去重" for t in prof["learning"]))
        log = self.jl("profile_log.json")
        self.assertEqual(log[-1]["summary"], "按周报更新")
        self.assertEqual(len(log[-1]["changes"]), 3)
        for bad in ({"summary": "x", "changes": [{"op": "add", "band": "learning", "area": "eval", "topic": "y"}]},  # no source
                    {"summary": "x", "changes": [{"op": "move", "id": "nope", "to": "far", "evidence": "e"}]},
                    {"summary": "", "changes": []}):
            self.write("patch.json", bad)
            with self.assertRaises(SystemExit):
                self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        self.write("patch.json", {"summary": "画像无变化：没有新证据", "changes": []})
        self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        self.assertEqual(len(self.jl("profile_log.json")), 2)

    def test_cards_per_batch(self):
        prof, hist = self.prof(), []
        five = _draft(areas=("harness", "eval", "systems", "research", "learning"),
                      topics=("acp-subagents", "new:主题一", "new:主题二", "new:主题三", "new:主题四"))
        self.assertTrue(any("正好 3 条" in e for e in self.r.validate(five, prof, hist, 3)))
        self.write("settings.json", {"classic": 0, "cards": 5})
        self.assertEqual(self.r.settings()["cards"], 5)
        self.assertEqual(self.r.validate(five, prof, hist, 3), [])            # 2 zone + 3 explore, 4 new
        self.assertTrue(self.r.validate(five, prof, hist, 4))                 # level 4 needs 5 new
        one = _draft(areas=("systems",), topics=("new:主题甲",))
        self.assertEqual(self.r.validate(one, prof, hist, 3, 1), [])
        self.write("settings.json", {"classic": 0, "cards": 99})
        self.assertEqual(self.r.settings()["cards"], 3)

    def test_classic_cards(self):
        prof, hist = self.prof(), []
        self.write("settings.json", {"classic": 1})
        errs = self.r.validate(_draft(), prof, hist, 3)
        self.assertTrue(any("经典理论" in e for e in errs))
        d = _draft(areas=("harness", "systems", "classics"), topics=("acp-subagents", "new:主题一", "new:Goodhart 定律"))
        self.assertTrue(any("缺 discipline" in e for e in self.r.validate(d, prof, hist, 3)))
        d["items"][2].update({"discipline": "经济学", "year": "1975", "title": "Goodhart's law"})
        self.assertEqual(self.r.validate(d, prof, hist, 3), [])
        self.commit(d)
        h = self.jl("history.json")
        self.assertEqual(h[-1]["discipline"], "经济学")
        d2 = _draft(areas=("harness", "systems", "classics"), topics=("acp-subagents", "new:主题二", "new:再推一次"), salt="z")
        d2["items"][2].update({"discipline": "经济学", "year": "1975", "title": "goodhart's law "})
        self.assertTrue(any("以前推过" in e for e in self.r.validate(d2, prof, h, 3)))  # same theory, new link
        self.assertEqual(self.r.classic_rotation(h)[-1], "经济学")             # just served -> last in rotation
        self.assertEqual(self.r.classic_target({"classic": 3}, 2), 2)         # capped by exploration cards
        self.assertEqual(self.r.classic_target({"classic": 1}, 0), 0)         # level 0: no classics

    def test_dislike_is_a_failed_recommendation(self):
        self.commit(_draft())
        items = self.jl("today.json")["items"]
        ev = lambda it, kind, at: {"item_id": it["id"], "kind": kind, "at": at, "area": it["area"],  # noqa: E731
                                   "topic_id": it["topic_id"], "title": it["title"]}
        events = [ev(items[1], "useful", "2026-12-24T09:00:00+08:00"), ev(items[1], "dislike", "2026-12-24T09:05:00+08:00"),
                  ev(items[2], "dislike", "2026-12-24T09:06:00+08:00")]
        self.write("feedback.json", events)
        marks = self.r.card_marks(events)
        self.assertTrue(marks[items[1]["id"]]["dislike"])
        self.assertNotIn("useful", marks[items[1]["id"]])                     # 不感兴趣 replaces 有用
        prof = self.prof()
        notes = self.r.apply_feedback(prof)
        self.assertFalse(any(d["item_id"] == items[1]["id"] for d in prof["deepen"]))
        self.assertTrue(any("推荐失败" in n for n in notes))
        lines = "\n".join(self.r.evidence_lines(prof, {}, self.jl("history.json"), []))
        self.assertIn("推荐失败", lines)
        self.assertIn(items[2]["title"], lines.split("推荐失败")[1])

    def test_interest_tags(self):
        self.write("settings.json", {"classic": 1, "tags": [{"name": "医学", "kind": "avoid", "by": "user"}]})
        prof = self.prof()
        self.assertNotIn("医学与流行病学", self.r.classic_rotation([], self.r.settings()))
        d = _draft(areas=("harness", "systems", "classics"), topics=("acp-subagents", "new:主题一", "new:流行病模型"))
        d["items"][2].update({"discipline": "医学与流行病学", "year": "1927", "title": "SIR model"})
        self.assertTrue(any("不感兴趣标签「医学」" in e for e in self.r.validate(d, prof, [], 3)))
        # the agent may add and drop its own tags, never the user's
        self.write("patch.json", {"summary": "按反馈更新标签", "changes": [
            {"op": "tag", "name": "产品策略", "kind": "like", "evidence": "连续 2 张有用"}]})
        self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        cfg = self.jl("settings.json")
        self.assertEqual({(t["name"], t["by"]) for t in cfg["tags"]}, {("医学", "user"), ("产品策略", "agent")})
        for bad in ({"op": "untag", "name": "医学", "evidence": "e"}, {"op": "tag", "name": "医学", "kind": "like", "evidence": "e"},
                    {"op": "tag", "name": "x", "kind": "maybe", "evidence": "e"}):
            self.write("patch.json", {"summary": "x", "changes": [bad]})
            with self.assertRaises(SystemExit):
                self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        self.write("patch.json", {"summary": "去掉", "changes": [{"op": "untag", "name": "产品策略", "evidence": "e"}]})
        self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        self.assertEqual([t["name"] for t in self.jl("settings.json")["tags"]], ["医学"])
        lines = "\n".join(self.r.evidence_lines(prof, self.r.settings(), [], []))
        self.assertIn("医学（用户）", lines)

    def test_backlog_pauses_scheduled_runs(self):
        self.commit(_draft())
        self.r.cmd_context()                                                  # 3 unread >= 3 per batch
        self.assertFalse(os.path.exists(os.path.join(self.tmp, "work", "context.md")))
        os.makedirs(os.path.join(self.tmp, "work"), exist_ok=True)
        open(os.path.join(self.tmp, "work", "force_next"), "w").close()      # 「再来一批」 forces one run
        self.r.cmd_context()
        self.assertTrue(os.path.exists(os.path.join(self.tmp, "work", "context.md")))
        self.assertFalse(os.path.exists(os.path.join(self.tmp, "work", "force_next")))
        os.remove(os.path.join(self.tmp, "work", "context.md"))
        self.write("settings.json", {"classic": 0, "pause_when_unread": False})
        self.r.cmd_context()
        self.assertTrue(os.path.exists(os.path.join(self.tmp, "work", "context.md")))

    def test_card_tags_and_stats(self):
        d = _draft(); d["items"][0]["tags"] = []
        self.assertTrue(any("tags" in e for e in self.r.validate(d, self.prof(), [], 3)))
        d = _draft(); d["items"][0]["tags"] = ["长" * 30]
        self.assertTrue(any("tags" in e for e in self.r.validate(d, self.prof(), [], 3)))
        self.commit(_draft())
        items = self.jl("today.json")["items"]
        self.assertEqual(items[0]["tags"], ["标签0", "共同标签"])
        ev = [{"item_id": items[0]["id"], "kind": "useful", "at": "2026-12-24T09:00:00+08:00"}]
        stats = self.r.tag_stats(self.jl("history.json"), self.r.card_marks(ev), days=9999)
        self.assertEqual(stats["共同标签"], [3, 1, 1, 0])
        self.write("settings.json", {"classic": 0, "tags": [{"name": "共同", "kind": "avoid", "by": "user"}]})
        self.assertTrue(any("不感兴趣标签" in e for e in self.r.validate(_draft(salt="q"), self.prof(), [], 3)))

    def test_knowledge_not_news(self):
        prof = self.prof()
        d = _draft(); d["items"][0]["type"] = "news"
        self.assertTrue(any("资讯卡片最多 0 张" in e for e in self.r.validate(d, prof, [], 3)))
        self.write("settings.json", {"classic": 0, "news_max": 1})
        self.assertEqual(self.r.validate(d, prof, [], 3), [])
        d = _draft(); d["items"][1].pop("lasting")
        self.assertTrue(any("lasting" in e for e in self.r.validate(d, prof, [], 3)))
        d = _draft(); d["items"][1]["title"] = "某公司发布新的评测框架"
        self.assertTrue(any("像资讯" in e for e in self.r.validate(d, prof, [], 3)))
        d = _draft(); d["items"][2].pop("type")
        self.assertTrue(any("type" in e for e in self.r.validate(d, prof, [], 3)))
        self.commit(_draft(salt="k"))
        self.assertEqual(self.jl("today.json")["items"][0]["type"], "knowledge")
        self.assertTrue(self.jl("today.json")["items"][0]["lasting"])

    def test_profile_update_changes_about(self):
        self.write("settings.json", {"classic": 0, "role": "旧描述", "search_terms": ["a"],
                                     "user_edits": {"curious": "2999-01-01T00:00:00+08:00"}})
        patch = {"summary": "工作重心变了", "changes": [
            {"op": "about", "field": "role", "value": "新描述", "evidence": "周报 12/20"},
            {"op": "about", "field": "search_terms", "value": ["x", " ", "y"], "evidence": "memory"},
            {"op": "about", "field": "style", "value": "中文，句子短", "evidence": "对话里的纠正"},
            {"op": "area", "key": "ops", "label": "运维", "keywords": ["k8s"], "evidence": "对话 12/22"},
            {"op": "area", "key": "eval", "keywords": ["rubric", "EVAL"], "evidence": "卡片有用 2 次"}]}
        self.write("patch.json", patch)
        self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        cfg, prof = self.jl("settings.json"), self.prof()
        self.assertEqual(cfg["role"], "新描述")
        self.assertEqual(cfg["search_terms"], ["x", "y"])
        self.assertEqual(cfg["style"], "中文，句子短")
        self.assertTrue(cfg["agent_edited_at"])
        self.assertFalse(prof["areas"]["ops"]["explore"])
        self.assertIn("rubric", prof["areas"]["eval"]["keywords"])
        self.assertEqual(prof["areas"]["eval"]["keywords"].count("eval"), 1)  # no duplicate, case-insensitive
        self.assertEqual({a["key"] for a in cfg["areas"]}, {"ops", "eval"})
        self.assertTrue(any("关于你" in c for c in self.jl("profile_log.json")[-1]["changes"]))
        for bad in ({"op": "about", "field": "curious", "value": "新方向", "evidence": "e"},   # user edited it
                    {"op": "about", "field": "notes_dir", "value": "/x", "evidence": "e"},     # not agent-editable
                    {"op": "area", "key": "research", "label": "x", "evidence": "e"},          # explore field
                    {"op": "about", "field": "role", "value": "新描述", "evidence": "e"}):     # unchanged
            self.write("patch.json", {"summary": "x", "changes": [bad]})
            with self.assertRaises(SystemExit):
                self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))

    def test_first_run_needs_no_settings(self):
        os.remove(os.path.join(self.tmp, "profile.json"))
        self.r.cmd_context()                                                # no settings, no profile: no stop
        prof = self.prof()
        self.assertFalse(self.r.has_zone(prof))
        self.assertEqual(self.r.mix_target(3, 3, False), (0, 3))           # all explore until areas exist
        text = open(os.path.join(self.tmp, "work", "context.md"), encoding="utf-8").read()
        self.assertIn("画像还很空", text)
        # the agent builds it from memory in the same run: areas first, then topics
        self.write("patch.json", {"summary": "从 Kiro Crew memory 建立画像", "changes": [
            {"op": "about", "field": "role", "value": "后端工程师", "evidence": "Kiro Crew memory"},
            {"op": "about", "field": "name", "value": "小林", "evidence": "Kiro Crew memory"},
            {"op": "area", "key": "payments", "label": "支付", "keywords": ["payment"], "evidence": "memory"},
            {"op": "add", "band": "learning", "area": "payments", "topic": "对账", "evidence": "对话 12/20"}]})
        self.r.cmd_profile_update(os.path.join(self.tmp, "patch.json"))
        prof = self.prof()
        self.assertTrue(self.r.has_zone(prof))
        self.assertEqual(prof["person"], "小林")
        self.assertEqual(self.r.tag_area("payment outage", self.r.area_patterns(prof)), "payments")
        self.r.cmd_init()                                                   # existing profile: unchanged
        self.assertEqual(self.prof()["person"], "小林")

    def test_init_uses_settings_areas_when_present(self):
        os.remove(os.path.join(self.tmp, "profile.json"))
        self.write("settings.json", {"classic": 0, "name": "小王", "areas": [
            {"key": "devops", "label": "DevOps", "keywords": ["k8s", "ci"]}, {"key": "research", "label": "撞名"}]})
        self.r.cmd_init()
        prof = self.prof()
        self.assertFalse(prof["areas"]["devops"]["explore"])
        self.assertTrue(prof["areas"]["research"]["explore"])               # shared explore field wins

    def test_migration_keeps_entries(self):
        old = self.jl("profile.json")
        counts = {b: len(old[b]) for b in ("mastered", "learning", "far")}
        new = self.r.migrate(json.loads(json.dumps(old)))
        self.assertEqual({b: len(new[b]) for b in counts}, counts)
        self.assertTrue(all(new["areas"][k]["explore"] for k in self.r.EXPLORE_AREAS))
        self.assertEqual(self.r.migrate(json.loads(json.dumps(new))), new)  # idempotent

    def test_history_backfill(self):
        hist = [{"date": "2026-12-24", "id": "x1", "title": "t", "link": "https://a/b"}]
        today = {"items": [{"id": "x1", "title": "t", "link": "https://a/b", "points": ["p"], "mark": "got"}]}
        out = self.r.migrate_history(hist, today)
        self.assertEqual(out[0]["points"], ["p"])
        self.assertNotIn("mark", out[0])

    def test_parse_feed_rss_and_atom(self):
        rss = """<rss><channel><item><title>A post</title><link>http://x.org/a?utm_source=rss</link>
          <description>&lt;p&gt;Hello&lt;/p&gt;</description><pubDate>Wed, 23 Dec 2026 10:00:00 GMT</pubDate></item>
          <item><title>Old</title><link>https://x.org/old</link><pubDate>Wed, 01 Jan 2020 10:00:00 GMT</pubDate></item></channel></rss>"""
        atom = """<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Paper</title><id>http://arxiv.org/abs/1v1</id>
          <link href="https://arxiv.org/abs/1v1" rel="alternate"/><summary>Abs</summary><published>2026-12-23T00:00:00Z</published></entry></feed>"""
        from datetime import datetime, timezone
        now = datetime(2026, 12, 24, tzinfo=timezone.utc)
        out = self.r.parse_feed(rss, "blog", "systems", now)
        self.assertEqual([(c["title"], c["link"], c["summary"]) for c in out], [("A post", "https://x.org/a", "Hello")])
        out = self.r.parse_feed(atom, "arxiv:x", "research", now)
        self.assertEqual(out[0]["link"], "https://arxiv.org/abs/1v1")
        mixed = self.r.interleave([{"area": "a"}, {"area": "a"}, {"area": "b"}])
        self.assertEqual([c["area"] for c in mixed], ["a", "b", "a"])

    def test_ask_topic_moves_toward_learning(self):
        self.r.cmd_ask_topic("research", "moe-arch", "想知道它对 agent 的影响")
        prof = self.jl("profile.json")
        self.assertFalse(prof["far"])
        self.assertIn("ZPD 对话", next(t for t in prof["learning"] if t["id"] == "moe-arch")["evidence"][-1])
        n = len(prof["learning"])
        self.r.cmd_ask_topic("infer", "prompt-cache", "")                  # mastered: unchanged
        self.assertEqual(len(self.jl("profile.json")["learning"]), n)


class TestImport(Base):
    def test_import_once(self):
        old = tempfile.mkdtemp()
        try:
            with open(os.path.join(old, "history.json"), "w") as f:
                json.dump([{"id": "x"}], f)
            with open(os.path.join(old, "notes.txt"), "w") as f:
                f.write("skip")
            with open(os.path.join(self.tmp, "IMPORT_FROM"), "w") as f:
                f.write(old)
            self.s._import_once()
            self.assertEqual(self.jl("history.json"), [{"id": "x"}])
            self.assertFalse(os.path.exists(os.path.join(self.tmp, "notes.txt")))
            self.assertFalse(os.path.exists(os.path.join(self.tmp, "IMPORT_FROM")))
            self.assertTrue(os.path.exists(os.path.join(self.tmp, "IMPORT_FROM.done")))
            self.s._import_once()  # no marker: nothing happens
        finally:
            shutil.rmtree(old)


class TestBackend(Base):
    def setUp(self):
        super().setUp()
        self.commit(_draft())
        self.srv = self.s.Server(("127.0.0.1", 0), self.s.Handler)
        self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()
        super().tearDown()

    def call(self, method, path, body=None, sign=True):
        data = json.dumps(body).encode() if body is not None else b""
        headers = {"Content-Type": "application/json"}
        if sign:
            ts = str(int(time.time()))
            msg = f"{ts}:{method}:{path}:{hashlib.sha256(data).hexdigest()}"
            headers["X-KiroCrew-Proxy"] = f"{ts}:" + hmac.new(SECRET.encode(), msg.encode(), hashlib.sha256).hexdigest()
        req = urllib.request.Request(f"http://127.0.0.1:{self.port}{path}", data=data if method == "POST" else None,
                                     headers=headers, method=method)
        try:
            with urllib.request.urlopen(req) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def test_health_and_auth(self):
        self.assertEqual(self.call("GET", "/health", sign=False)[0], 200)
        self.assertEqual(self.call("GET", "/apps/zpd-daily/api/state", sign=False)[0], 401)
        self.assertEqual(self.call("POST", "/apps/zpd-daily/api/settings", {"explore_level": 1}, sign=False)[0], 401)

    def test_state_read_and_useful(self):
        code, st = self.call("GET", "/apps/zpd-daily/api/state")
        self.assertEqual(code, 200)
        self.assertEqual(len(st["today"]["items"]), 3)
        self.assertEqual(st["paths"]["data_dir"], self.tmp)
        self.assertEqual(st["settings"]["explore_level"], 3)
        iid = st["today"]["items"][0]["id"]
        fb = "/apps/zpd-daily/api/feedback"
        self.assertEqual(self.call("POST", fb, {"item_id": iid, "kind": "useful"})[0], 200)
        it = self.call("GET", "/apps/zpd-daily/api/state")[1]["today"]["items"][0]
        self.assertTrue(it["read_at"] and it["useful_at"])
        self.call("POST", fb, {"item_id": iid, "kind": "unuseful"})
        st = self.call("GET", "/apps/zpd-daily/api/state")[1]
        self.assertTrue(st["today"]["items"][0]["read_at"])
        self.assertEqual(st["today"]["items"][0]["useful_at"], "")
        self.assertTrue(st["history"][-1].get("points"))                     # history carries full cards
        self.assertEqual(self.call("POST", fb, {"item_id": iid, "kind": "dislike"})[0], 200)
        self.assertTrue(self.call("GET", "/apps/zpd-daily/api/state")[1]["today"]["items"][0]["dislike_at"])
        self.call("POST", fb, {"item_id": iid, "kind": "unread"})
        self.assertEqual(self.call("GET", "/apps/zpd-daily/api/state")[1]["today"]["items"][0]["read_at"], "")

    def test_settings(self):
        api = "/apps/zpd-daily/api/settings"
        self.assertEqual(self.call("POST", api, {"explore_level": 6})[0], 400)
        self.assertEqual(self.call("POST", api, {"explore_level": True})[0], 400)
        self.assertEqual(self.call("POST", api, {"schedule": {"days": ["mon", "xx"], "time": "07:00"}})[0], 400)
        self.assertEqual(self.call("POST", api, {"schedule": {"days": ["mon"], "time": "25:00"}})[0], 400)
        self.assertEqual(self.call("POST", api, {"areas": [{"key": "Bad Key"}]})[0], 400)
        code, res = self.call("POST", api, {"explore_level": 5, "schedule": {"days": ["fri", "mon"], "time": "08:30", "timezone": "Asia/Shanghai"},
                                            "role": "SA", "search_terms": ["a", " ", "b"], "areas": [{"key": "ops", "label": "运维", "keywords": ["k8s"]}]})
        self.assertEqual(code, 200)
        s = self.jl("settings.json")
        self.assertEqual(s["explore_level"], 5)
        self.assertEqual(s["schedule"]["days"], ["mon", "fri"])
        self.assertEqual(s["search_terms"], ["a", "b"])
        self.assertEqual(s["areas"][0]["keywords"], ["k8s"])
        self.assertEqual(self.r.settings()["explore_level"], 5)               # the script reads the same file
        self.assertEqual(set(s["user_edits"]), {"role", "search_terms", "areas"})  # what the user changed by hand
        self.assertEqual(self.call("POST", api, {"cards": 0})[0], 400)
        self.assertEqual(self.call("POST", api, {"tags": [{"name": "", "kind": "like"}]})[0], 400)
        tg = self.jl("settings.json")
        tg["tags"] = [{"name": "经济学", "kind": "like", "by": "agent"}, {"name": "法律", "kind": "avoid", "by": "agent"}]
        self.write("settings.json", tg)
        self.assertEqual(self.call("POST", api, {"tags": [{"name": "医学", "kind": "avoid"}], "drop_agent_tags": ["法律"]})[0], 200)
        self.assertEqual({(t["name"], t["by"]) for t in self.jl("settings.json")["tags"]}, {("医学", "user"), ("经济学", "agent")})
        self.assertEqual(self.call("POST", api, {"pause_when_unread": "yes"})[0], 400)
        self.assertEqual(self.call("POST", api, {"news_max": 4})[0], 400)
        self.assertEqual(self.call("POST", api, {"news_max": 2})[0], 200)
        self.assertEqual(self.call("POST", "/apps/zpd-daily/api/force", {})[0], 200)
        self.assertTrue(os.path.exists(os.path.join(self.tmp, "work", "force_next")))
        self.assertEqual(self.call("POST", api, {"language": "fr"})[0], 400)
        self.assertEqual(self.call("POST", api, {"language": "en"})[0], 200)
        self.assertEqual(self.call("POST", api, {"cards": 6})[0], 200)
        s2 = self.jl("settings.json")
        self.assertEqual(s2["cards"], 6)
        self.assertEqual(s2["user_edits"], s["user_edits"])                   # cards is not 关于你

    def test_chat_slot_setup_and_log(self):
        api = "/apps/zpd-daily/api/chat"
        self.assertEqual(self.call("POST", api, {"slot": "bad key with spaces"})[0], 400)
        self.assertEqual(self.call("POST", api, {"slot": "zpd-daily-chat"})[0], 200)
        self.assertEqual(self.call("POST", api, {"setup": "other"})[0], 400)
        self.assertEqual(self.call("POST", api, {"setup": "zpd-daily-chat"})[0], 200)
        self.assertEqual(self.call("POST", api, {"asked": "为什么？", "status": "dispatched", "item_id": "x"})[0], 200)
        self.assertEqual(self.call("POST", api, {"asked": "为什么？", "status": "rm -rf"})[0], 400)
        st = self.call("GET", "/apps/zpd-daily/api/state")[1]
        self.assertEqual(st["chat"], {"slot": "zpd-daily-chat", "setup": True, "asked": 1})

    def test_feedback_rejects_bad_input(self):
        fb = "/apps/zpd-daily/api/feedback"
        self.assertEqual(self.call("POST", fb, {"item_id": "x", "kind": "read"})[0], 400)      # unknown card
        iid = self.call("GET", "/apps/zpd-daily/api/state")[1]["today"]["items"][0]["id"]
        self.assertEqual(self.call("POST", fb, {"item_id": iid, "kind": "got"})[0], 400)       # old kinds are read-only
        self.assertEqual(self.call("POST", fb, {"item_id": iid, "kind": "rm -rf"})[0], 400)


if __name__ == "__main__":
    unittest.main()
