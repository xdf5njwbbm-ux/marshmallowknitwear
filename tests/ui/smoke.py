"""
UI smoke test with a mocked Supabase backend (no real database needed).

Walks the main screens on a phone-sized and a desktop-sized browser, fails on any console
error, and saves screenshots to tests/ui/screenshots/.

    npm run build:mock        # builds dist/ pointing at the fake backend
    python3 tests/ui/smoke.py # needs: pip install playwright && playwright install chromium
"""
import base64
import json
import re
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import Page, Route, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SHOTS = ROOT / "tests" / "ui" / "screenshots"
BASE = "http://localhost:4319/marshmallowknitwear"
API = "http://mock.supabase.test"

now = datetime.now(timezone.utc)
iso = lambda d: d.isoformat().replace("+00:00", "Z")

ADMIN = {"id": "00000000-0000-0000-0000-0000000000a1", "email": "manager@furnituresourcefl.com",
         "full_name": "Dana Whitfield", "role": "admin", "status": "active", "created_at": iso(now - timedelta(days=3))}
EMPLOYEE = {"id": "00000000-0000-0000-0000-0000000000e1", "email": "marcus@furnituresourcefl.com",
            "full_name": "Marcus Bell", "role": "employee", "status": "active", "created_at": iso(now - timedelta(days=1))}
PEOPLE = {ADMIN["email"]: ADMIN, EMPLOYEE["email"]: EMPLOYEE}
INVITE_TOKEN = "A" * 43

directory = [
    {**ADMIN, "deactivated_at": None, "last_sign_in_at": iso(now), "invited_by": None},
    {**EMPLOYEE, "deactivated_at": None, "last_sign_in_at": iso(now - timedelta(hours=5)), "invited_by": ADMIN["id"]},
    {"id": "00000000-0000-0000-0000-0000000000e2", "email": "keisha@furnituresourcefl.com", "full_name": "Keisha Grant",
     "role": "employee", "status": "deactivated", "created_at": iso(now - timedelta(days=20)),
     "deactivated_at": iso(now - timedelta(days=2)), "last_sign_in_at": iso(now - timedelta(days=9)), "invited_by": ADMIN["id"]},
]
invitations = [
    {"id": "10000000-0000-0000-0000-000000000001", "email": "tony@furnituresourcefl.com", "full_name": "Tony Ruiz",
     "status": "pending", "effective_status": "pending", "expires_at": iso(now + timedelta(hours=40)), "send_count": 1,
     "last_sent_at": iso(now - timedelta(hours=8)), "email_delivered": True, "accepted_at": None, "revoked_at": None,
     "created_at": iso(now - timedelta(hours=8))},
    {"id": "10000000-0000-0000-0000-000000000002", "email": "lee@furnituresourcefl.com", "full_name": "",
     "status": "pending", "effective_status": "expired", "expires_at": iso(now - timedelta(hours=3)), "send_count": 2,
     "last_sent_at": iso(now - timedelta(hours=51)), "email_delivered": False, "accepted_at": None, "revoked_at": None,
     "created_at": iso(now - timedelta(days=4))},
    {"id": "10000000-0000-0000-0000-000000000003", "email": EMPLOYEE["email"], "full_name": "Marcus Bell",
     "status": "accepted", "effective_status": "accepted", "expires_at": iso(now + timedelta(hours=20)), "send_count": 1,
     "last_sent_at": iso(now - timedelta(days=1)), "email_delivered": True, "accepted_at": iso(now - timedelta(days=1)),
     "revoked_at": None, "created_at": iso(now - timedelta(days=1))},
]
activity = [
    {"id": 3, "actor_id": EMPLOYEE["id"], "actor_email": EMPLOYEE["email"], "action": "invitation.accepted",
     "target_type": "invitation", "target_id": invitations[2]["id"], "target_label": EMPLOYEE["email"], "details": {},
     "created_at": iso(now - timedelta(days=1))},
    {"id": 2, "actor_id": ADMIN["id"], "actor_email": ADMIN["email"], "action": "invitation.created",
     "target_type": "invitation", "target_id": invitations[0]["id"], "target_label": "tony@furnituresourcefl.com",
     "details": {"email_delivered": True}, "created_at": iso(now - timedelta(hours=8))},
    {"id": 1, "actor_id": ADMIN["id"], "actor_email": ADMIN["email"], "action": "admin.provisioned",
     "target_type": "profile", "target_id": ADMIN["id"], "target_label": ADMIN["email"], "details": {},
     "created_at": iso(now - timedelta(days=3))},
]


# ---------------------------------------------------------------- certifications (mocked engine)
CONTENT = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e",
     "import {normalize} from './content/certifications/schema.mjs';"
     "import b from './content/certifications/bedroom.mjs';"
     "console.log(JSON.stringify(normalize(b)))"], cwd=ROOT))
B_LESSONS = CONTENT["lessons"]
B_CHECKS = {a["lesson_key"]: a for a in CONTENT["assessments"] if a["kind"] == "lesson_check"}
B_EXAMS = [a for a in CONTENT["assessments"] if a["kind"] != "lesson_check"]
QUESTIONS = {}
for q in CONTENT["questions"]:
    QUESTIONS.setdefault(q["assessment_key"], []).append(q)
CATS = [("bedroom", "Bedroom Furniture", True), ("living_room", "Living Room Furniture", False),
        ("dining_room", "Dining Room Furniture", False), ("mattresses", "Mattresses and Bedding", False),
        ("home_office", "Home Office and Occasional Furniture", False)]
cert = {"done": {0}, "passed": {0}, "answers": {}, "attempts": []}

# Spanish, as the database serves it to a reader whose profile says Español (see 20261207231136_bilingual.sql).
ES = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e",
     "import b from './content/translations/es/bedroom.mjs';"
     "import c from './content/translations/es/categories.mjs';"
     "console.log(JSON.stringify({...b, categories: c}))"], cwd=ROOT))
LANG: dict[str, str] = {}  # each person's saved language (profiles.language)
reader = {"lang": "en"}  # the language of whoever made the current request


def es_markers(prompt):
    return "".join(re.findall(r"\s*\[\[(?:photo|diagram):[a-z0-9-]+\]\]", prompt))


def cat_info(cid):
    name, pub = next((n, p) for c, n, p in CATS if c == cid)
    if reader["lang"] == "es":
        name = ES["categories"][cid]["name"]
    return {"id": cid, "name": name, "description": f"{name} description.", "published": pub, "sort_order": 1,
            "cycle": 1, "cycle_started_at": iso(now - timedelta(days=5)), "cycle_reason": None}


def lesson_items():
    items, prev_ok = [], True
    for i, l in enumerate(B_LESSONS):
        awaiting = l["content_status"] == "awaiting_content"
        state = "awaiting_content" if awaiting else "completed" if i in cert["done"] else "available" if prev_ok else "locked"
        chk = B_CHECKS.get(l["key"])
        check = None
        if chk:
            cstate = "passed" if i in cert["passed"] else "locked" if i not in cert["done"] else "available"
            check = {"id": f"c-{i}", "title": chk["title"], "kind": "lesson_check", "state": cstate, "required": True,
                     "pass_percent": 80, "question_count": 10, "best_score": 100 if i in cert["passed"] else None,
                     "last_score": None, "last_attempt_id": None, "open_attempt_id": None, "locked_reason": None}
        if not awaiting:
            prev_ok = prev_ok and i in cert["done"] and i in cert["passed"]
        items.append({"id": f"l-{i}", "title": l["title"], "summary": l["summary"], "minutes": l["minutes"],
                      "sort_order": l["sort_order"], "required": True, "content_status": l["content_status"],
                      "awaiting_note": l["awaiting_note"], "state": state,
                      "completed_at": iso(now) if i in cert["done"] else None,
                      "assigned_reason": "Refresher after a customer mix-up" if i == 3 else None, "check": check})
    return items


def exam_items():
    out = []
    for a in B_EXAMS:
        awaiting = a["content_status"] == "awaiting_content"
        out.append({"id": a["key"], "kind": a["kind"], "title": a["title"], "description": a["description"],
                    "pass_percent": a["pass_percent"], "question_count": a["question_count"], "required": True,
                    "content_status": a["content_status"], "awaiting_note": a["awaiting_note"],
                    "state": "awaiting_content" if awaiting else "locked",
                    "locked_reason": ("Waiting on store content from your manager: Presenting the protection plan for bedroom furniture."
                                      if a["kind"] == "final" else "Finish every lesson and pass its knowledge check first."),
                    "best_score": None, "last_score": None, "last_passed": None, "last_attempt_id": None,
                    "open_attempt_id": None, "assigned_reason": None, "attempts": 0})
    return out


def summary(cid, status=None):
    if cid != "bedroom":
        return {"category": cat_info(cid), "status": "locked", "authorized": False, "complete": False, "certified_at": None,
                "suspension": None, "blockers": ["Training for this category hasn't been published yet."],
                "counts": {k: 0 for k in ["lessons_done", "lessons_total", "checks_passed", "checks_total", "exams_passed", "exams_total"]}}
    lessons = lesson_items()
    done = sum(1 for l in lessons if l["state"] == "completed")
    passed = sum(1 for l in lessons if l["check"] and l["check"]["state"] == "passed")
    return {"category": cat_info(cid), "status": status or ("in_progress" if done else "locked"), "authorized": status == "certified",
            "complete": status == "certified", "certified_at": iso(now - timedelta(days=2)) if status == "certified" else None,
            "suspension": None,
            "counts": {"lessons_done": done, "lessons_total": 14, "checks_passed": passed, "checks_total": 13,
                       "exams_passed": 0, "exams_total": 4},
            "blockers": [f"Finish the lessons: {done} of 14 done.", f"Pass the lesson knowledge checks: {passed} of 13 passed.",
                         "Pass the Furniture identification quiz (85% or higher).",
                         "Waiting on store content from your manager: Presenting the protection plan for bedroom furniture."]}


def detail(cid):
    return {**summary(cid), "lessons": lesson_items() if cid == "bedroom" else [],
            "assessments": exam_items() if cid == "bedroom" else [], "failed_questions": [],
            "history": [{"event": "assessment_passed", "cycle": 1, "created_at": iso(now - timedelta(hours=3)),
                         "detail": {"title": "Bed frame identification and platform beds: knowledge check", "score": 100}},
                        {"event": "lesson_completed", "cycle": 1, "created_at": iso(now - timedelta(hours=4)),
                         "detail": {"title": "Bed frame identification and platform beds"}}]}


def cert_rpc(name, body, route):
    if name == "cert_my_overview":
        return reply(route, [summary(c) for c, _, _ in CATS])
    if name == "cert_my_category":
        return reply(route, detail(body["p_category"]))
    if name == "cert_get_lesson":
        i = int(body["p_lesson"].split("-")[1])
        items = lesson_items()
        item, l = items[i], B_LESSONS[i]
        admin = caller(route) == ADMIN["id"]
        if reader["lang"] == "es":
            l = {**l, **{k: ES["lessons"][l["key"]][k] for k in ("title", "summary", "topics", "body")}}
        return reply(route, {"lesson": {"id": item["id"], "title": l["title"], "summary": l["summary"], "minutes": l["minutes"],
                                        "topics": l["topics"], "content_status": l["content_status"], "awaiting_note": l["awaiting_note"],
                                        "body": l["body"] if admin or item["state"] in ("available", "completed") else None,
                                        "translation": "ok" if reader["lang"] == "es" else None},
                             "category": {"id": "bedroom", "name": cat_info("bedroom")["name"]},
                             "state": "preview" if admin else item["state"], "completed_at": item["completed_at"],
                             "assigned_reason": item["assigned_reason"], "check": item["check"], "position": i + 1, "total": 14,
                             "prev_id": f"l-{i - 1}" if i else None, "next_id": f"l-{i + 1}" if i < 13 else None, "preview": admin})
    if name == "cert_complete_lesson":
        cert["done"].add(int(body["p_lesson"].split("-")[1]))
        return reply(route, {"ok": True, "already": False, "status": "in_progress"})
    if name == "cert_start_attempt":
        i = int(body["p_assessment"].split("-")[1])
        qs = QUESTIONS[B_CHECKS[B_LESSONS[i]["key"]]["key"]][:10]
        cert["current"] = {"i": i, "qs": qs}
        return reply(route, {"attempt_id": f"att-{i}", "started_at": iso(now), "submitted_at": None,
                             "assessment": {"id": f"c-{i}", "kind": "lesson_check",
                                            "title": B_CHECKS[B_LESSONS[i]["key"]]["title"] if reader["lang"] == "en" else
                                            ES["lessons"][B_LESSONS[i]["key"]]["title"] + ": evaluación de conocimientos",
                                            "description": "", "pass_percent": 80, "question_count": 10, "category_id": "bedroom",
                                            "lesson_id": f"l-{i}"},
                             "questions": [{"id": q["key"], "prompt": q["prompt"], "options": q["options"]} if reader["lang"] == "en" else
                                           {"id": q["key"], "prompt": ES["questions"][q["key"]]["q"] + es_markers(q["prompt"]),
                                            "options": [{"id": o["id"], "text": ES["questions"][q["key"]]["a"][ord(o["id"]) - 97]}
                                                        for o in q["options"]]}
                                           for q in qs],
                             "translation": "ok" if reader["lang"] == "es" else None,
                             "answers": {}})
    if name == "cert_save_answer":
        cert["answers"][body["p_question"]] = body["p_option"]
        return reply(route, {"saved": True})
    if name == "cert_submit_attempt":
        cur = cert["current"]
        correct = sum(1 for q in cur["qs"] if cert["answers"].get(q["key"]) == "a")
        passed = correct * 100 >= 80 * 10
        if passed:
            cert["passed"].add(cur["i"])
        return reply(route, {"attempt_id": f"att-{cur['i']}", "score": correct * 10, "passed": passed, "correct": correct,
                             "total": 10, "missed": 10 - correct, "pass_percent": 80, "category_id": "bedroom",
                             "assessment": {"id": f"c-{cur['i']}", "title": "check", "kind": "lesson_check", "lesson_id": None},
                             "status": "in_progress", "newly_certified": False})
    if name == "cert_review_attempt":
        cur = cert["current"]
        missed = [q for q in cur["qs"] if cert["answers"].get(q["key"]) != "a"]
        return reply(route, {"attempt_id": f"att-{cur['i']}", "submitted_at": iso(now), "score": (5 - len(missed)) * 20,
                             "passed": len(missed) <= 1, "correct": 5 - len(missed), "total": 5, "pass_percent": 80, "invalidated": False,
                             "assessment": {"id": f"c-{cur['i']}", "title": B_CHECKS[B_LESSONS[cur['i']]["key"]]["title"],
                                            "kind": "lesson_check", "category_id": "bedroom", "lesson_id": f"l-{cur['i']}"},
                             "missed": [{"question_id": q["key"], "prompt": q["prompt"],
                                         "your_answer": next(o["text"] for o in q["options"] if o["id"] == cert["answers"].get(q["key"])),
                                         "explanation": q["explanation"]} for q in missed]})
    if name == "admin_cert_matrix":
        def cells(status_for_bedroom):
            return {c: {"status": status_for_bedroom if c == "bedroom" else "locked", "authorized": status_for_bedroom == "certified" and c == "bedroom",
                        "certified_at": None, "counts": summary(c)["counts"]} for c, _, _ in CATS}
        return reply(route, {"categories": [{**cat_info(c), "lessons": 14 if c == "bedroom" else 0, "awaiting": 1 if c == "bedroom" else 0}
                                            for c, _, _ in CATS],
                             "employees": [{"id": EMPLOYEE["id"], "full_name": "Marcus Bell", "email": EMPLOYEE["email"],
                                            "account_status": "active", "cells": cells("in_progress")},
                                           {"id": directory[2]["id"], "full_name": "Keisha Grant", "email": directory[2]["email"],
                                            "account_status": "deactivated", "cells": cells("suspended")}]})
    if name == "admin_cert_employee":
        cats = []
        for c, _, _ in CATS:
            d = detail(c)
            d["attempts"] = [] if c != "bedroom" else [
                {"id": "att-0", "assessment_id": "c-0", "title": B_CHECKS[B_LESSONS[0]["key"]]["title"], "kind": "lesson_check",
                 "cycle": 1, "started_at": iso(now - timedelta(hours=3)), "submitted_at": iso(now - timedelta(hours=3)),
                 "score": 100, "passed": True, "correct": 5, "total": 5, "pass_percent": 80, "reviewed_at": None,
                 "invalidated_at": None, "invalidated_reason": None, "abandoned_at": None},
                {"id": "att-0b", "assessment_id": "c-0", "title": B_CHECKS[B_LESSONS[0]["key"]]["title"], "kind": "lesson_check",
                 "cycle": 1, "started_at": iso(now - timedelta(hours=4)), "submitted_at": iso(now - timedelta(hours=4)),
                 "score": 60, "passed": False, "correct": 6, "total": 10, "pass_percent": 80, "reviewed_at": iso(now - timedelta(hours=4)),
                 "invalidated_at": None, "invalidated_reason": None, "abandoned_at": None}]
            d["suspensions"], d["assignments"] = [], []
            cats.append(d)
        return reply(route, {"employee": {"id": EMPLOYEE["id"], "full_name": "Marcus Bell", "email": EMPLOYEE["email"],
                                          "status": "active", "created_at": EMPLOYEE["created_at"]},
                             "categories": cats, "history": [{**h, "category_id": "bedroom", "by_admin": False} for h in detail("bedroom")["history"]]})
    if name == "admin_cert_attempt":
        qs = QUESTIONS[B_CHECKS[B_LESSONS[0]["key"]]["key"]][:10]
        return reply(route, {"attempt": {"id": "att-0b", "cycle": 1, "started_at": iso(now), "submitted_at": iso(now), "score": 60,
                                         "passed": False, "correct": 6, "total": 10, "pass_percent": 80, "reviewed_at": iso(now),
                                         "invalidated_at": None, "invalidated_reason": None, "abandoned_at": None},
                             "assessment": {"id": "c-0", "title": B_CHECKS[B_LESSONS[0]["key"]]["title"], "kind": "lesson_check", "category_id": "bedroom"},
                             "employee": {"id": EMPLOYEE["id"], "full_name": "Marcus Bell", "email": EMPLOYEE["email"]},
                             "questions": [{"id": q["key"], "prompt": q["prompt"], "options": q["options"], "correct_option": "a",
                                            "chosen_option": "a" if k < 6 else "b", "is_correct": k < 6, "explanation": q["explanation"]}
                                           for k, q in enumerate(qs)]})
    if name in ("admin_cert_suspend", "admin_cert_reinstate", "admin_cert_require_retake", "admin_cert_assign_training"):
        return reply(route, detail("bedroom"))
    return False  # not a certification call this mock knows


# ---------------------------------------------------------------- onboarding (mocked)
ANSWER_KEYS = ["about_me", "hobbies", "days_off", "passions", "fun_fact", "looking_forward"]
SAMPLE_INTRO = {
    "about_me": "Born and raised in Jacksonville. I'm the friend who helps everyone move.",
    "hobbies": "Fishing off the Mayport jetties and pickup basketball.",
    "days_off": "Beach mornings with my daughter, then grilling.",
    "passions": "Saving up to buy my first house.",
    "fun_fact": "I once sold a sofa to a sofa designer.",
    "looking_forward": "Learning the bedroom collections and closing my first big set.",
}
# The Introduction video: a 6-second clip, so the "watch it all before NEXT" rule can be tested for real.
VIDEO_FILE = ROOT / "tests" / "ui" / "fixture-video.webm"
VIDEO_UPLOAD = {"kind": "upload", "video_path": "welcome/1765000000-welcome.webm", "poster_path": None,
                "duration": 6.012, "updated_at": iso(now)}
onboard = {"seen": False, "answers": dict.fromkeys(ANSWER_KEYS, ""), "completed": None, "video": dict(VIDEO_UPLOAD),
           "furthest": 0.0, "progress_at": None, "video_done": None}


def video_progress():
    v = onboard["video"]
    return {"required": v["kind"] == "upload", "furthest": onboard["furthest"], "duration": v.get("duration"),
            "completed": v["kind"] != "upload" or bool(onboard["video_done"] or onboard["completed"]),
            "completed_at": onboard["video_done"]}


def record_progress(position):
    """Like the database: progress only moves forward at about playback speed."""
    t = time.monotonic()
    allow = 4 if onboard["progress_at"] is None else (t - onboard["progress_at"]) * 1.25 + 4
    onboard["furthest"] = max(onboard["furthest"], min(position, onboard["furthest"] + allow, onboard["video"]["duration"]))
    onboard["progress_at"] = t
    if onboard["furthest"] >= onboard["video"]["duration"] - 1 and not onboard["video_done"]:
        onboard["video_done"] = iso(datetime.now(timezone.utc))


def onboarding_status(sub):
    if sub != EMPLOYEE["id"]:
        return {"required": False, "step": "not_needed", "answers": dict.fromkeys(ANSWER_KEYS, ""),
                "welcome_seen_at": None, "completed_at": None, "video": onboard["video"], "video_progress": None}
    step = "complete" if onboard["completed"] else "introduction" if onboard["seen"] else "welcome"
    return {"required": not onboard["completed"], "step": step, "answers": onboard["answers"],
            "welcome_seen_at": iso(now) if onboard["seen"] else None, "completed_at": onboard["completed"],
            "video": onboard["video"], "video_progress": video_progress()}


def onboarding_rpc(name, body, route):
    sub = caller(route)
    if name == "onboarding_status":
        return reply(route, onboarding_status(sub))
    if name == "onboarding_video_progress":
        if not onboard["completed"] and not onboard["video_done"]:
            record_progress(float(body["p_position"]))
        return reply(route, video_progress())
    if name in ("onboarding_save", "onboarding_complete"):
        if onboard["completed"]:
            return reply(route, {"code": "P0001", "message": "Your introduction is already submitted."}, 400)
        if (body.get("p_welcome_seen") or name == "onboarding_complete") and not video_progress()["completed"]:
            return reply(route, {"code": "P0001", "message": "Please watch the entire video to continue."}, 400)
        for k, v in (body.get("p_answers") or {}).items():
            onboard["answers"][k] = v
        if body.get("p_welcome_seen") or name == "onboarding_complete":
            onboard["seen"] = True
        if name == "onboarding_save":
            return reply(route, onboarding_status(sub))
        if any(not onboard["answers"][k].strip() for k in ANSWER_KEYS):
            return reply(route, {"code": "22023", "message": "Answer every question before you finish."}, 400)
        onboard["completed"] = iso(datetime.now(timezone.utc))
        activity.insert(0, {"id": 100 + len(activity), "actor_id": EMPLOYEE["id"], "actor_email": EMPLOYEE["email"],
                            "action": "onboarding.completed", "target_type": "profile", "target_id": EMPLOYEE["id"],
                            "target_label": "Marcus Bell", "details": {}, "created_at": onboard["completed"]})
        return reply(route, {"completed_at": onboard["completed"], "start": {"category": "bedroom", "lesson": "l-0"}})
    if name == "admin_onboarding_overview":
        return reply(route, {"video": onboard["video"], "employees": [
            {"id": EMPLOYEE["id"], "full_name": "Marcus Bell", "email": EMPLOYEE["email"], "account_status": "active",
             "status": "complete" if onboard["completed"] else "in_progress", "answered": 6,
             "completed_at": onboard["completed"]},
            {"id": directory[2]["id"], "full_name": "Keisha Grant", "email": directory[2]["email"],
             "account_status": "deactivated", "status": "not_started", "answered": 0, "completed_at": None}]})
    if name == "admin_employee_introduction":
        done = body.get("p_user") == EMPLOYEE["id"] and onboard["completed"]
        return reply(route, {"status": "complete" if done else "not_started", "answered": 6 if done else 0, "total": 6,
                             "welcome_seen_at": None, "started_at": None, "completed_at": onboard["completed"] if done else None,
                             "answers": onboard["answers"] if done else None})
    if name == "admin_set_onboarding_video":
        kind = body["p_kind"]
        if kind not in ("none", "upload"):
            return reply(route, {"code": "22023", "message": "Choose an uploaded video or no video."}, 400)
        onboard["video"] = {"kind": kind, "video_path": body.get("p_video_path") if kind == "upload" else None,
                            "poster_path": body.get("p_poster_path"), "duration": body.get("p_duration"),
                            "updated_at": iso(datetime.now(timezone.utc))}
        return reply(route, onboard["video"])
    return False


def b64(obj) -> str:
    return base64.urlsafe_b64encode(json.dumps(obj).encode()).decode().rstrip("=")


def session_for(person) -> dict:
    exp = int(time.time()) + 3600
    token = ".".join([b64({"alg": "HS256", "typ": "JWT"}),
                      b64({"sub": person["id"], "email": person["email"], "role": "authenticated",
                           "aud": "authenticated", "exp": exp, "session_id": "s1"}), "sig"])
    user = {"id": person["id"], "email": person["email"], "aud": "authenticated", "role": "authenticated",
            "app_metadata": {}, "user_metadata": {}, "created_at": person["created_at"]}
    return {"access_token": token, "token_type": "bearer", "expires_in": 3600, "expires_at": exp,
            "refresh_token": "r-" + person["id"], "user": user}


def caller(route: Route):
    auth = route.request.headers.get("authorization", "")
    try:
        payload = auth.split(".")[1]
        payload += "=" * (-len(payload) % 4)
        return json.loads(base64.urlsafe_b64decode(payload))["sub"]
    except Exception:
        return None


def reply(route: Route, body, status=200):
    route.fulfill(status=status, content_type="application/json", body=json.dumps(body),
                  headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*",
                           "Access-Control-Allow-Methods": "*"})


def handle(route: Route):
    req = route.request
    url = urlparse(req.url)
    path = url.path
    if req.method == "OPTIONS":
        return reply(route, {})
    reader["lang"] = LANG.get(caller(route) or "", "en")
    body = {}
    if req.post_data:
        try:
            body = json.loads(req.post_data)
        except Exception:
            body = {}

    if path == "/auth/v1/token":
        person = PEOPLE.get(body.get("email", ""))
        if not person or body.get("password") != "Sofa-Sale-2026":
            return reply(route, {"error": "invalid_grant", "error_description": "Invalid login credentials",
                                 "code": "invalid_credentials", "msg": "Invalid login credentials"}, 400)
        return reply(route, session_for(person))
    if path == "/auth/v1/logout":
        return route.fulfill(status=204, headers={"Access-Control-Allow-Origin": "*"})
    if path == "/auth/v1/user":
        sub = caller(route)
        person = next((p for p in PEOPLE.values() if p["id"] == sub), None)
        return reply(route, session_for(person)["user"] if person else {"msg": "no"}, 200 if person else 401)

    if path == "/rest/v1/profiles":
        sub = caller(route)
        person = next((p for p in PEOPLE.values() if p["id"] == sub), None)
        if req.method == "PATCH":
            return reply(route, [])
        return reply(route, [{**person, "language": LANG.get(sub, "en")}] if person else [])
    if path == "/rest/v1/rpc/set_my_language":
        LANG[caller(route)] = body["p_language"]
        return reply(route, body["p_language"])
    if path == "/rest/v1/rpc/admin_translation_gaps":
        return reply(route, {"locale": "es", "checked": 24, "gaps": [
            {"kind": "question", "key": "living.sofas.check.q2", "category_id": "living_room",
             "label": "What arm style is straight and squared off, with a flat top?", "status": "out_of_date"}]})
    if path == "/rest/v1/rpc/admin_dashboard_stats":
        return reply(route, {"total_employees": 2, "active_employees": 1, "deactivated_employees": 1,
                             "signed_in_last_7_days": 1, "never_signed_in": 0, "pending_invitations": 1,
                             "expired_invitations": 1, "accepted_invitations": 1, "revoked_invitations": 0})
    if path.startswith("/rest/v1/rpc/cert_") or path.startswith("/rest/v1/rpc/admin_cert_"):
        if cert_rpc(path.rsplit("/", 1)[1], body, route) is not False:
            return None
    if path.startswith("/rest/v1/rpc/onboarding_") or path in (
            "/rest/v1/rpc/admin_onboarding_overview", "/rest/v1/rpc/admin_employee_introduction",
            "/rest/v1/rpc/admin_set_onboarding_video"):
        if onboarding_rpc(path.rsplit("/", 1)[1], body, route) is not False:
            return None
    if path.startswith("/storage/v1/object/sign/") and req.method == "GET":  # the signed video itself
        return route.fulfill(status=200, content_type="video/webm", body=VIDEO_FILE.read_bytes())
    if path.startswith("/storage/v1/object/sign/onboarding-media/"):
        return reply(route, {"signedURL": path.replace("/storage/v1", "") + "?token=t"})
    if path.startswith("/storage/v1/object/onboarding-media"):
        return reply(route, {"Key": path.split("/object/", 1)[1]} if req.method == "POST" else [])
    if path == "/rest/v1/rpc/admin_employee_directory":
        return reply(route, directory)
    if path == "/rest/v1/invitation_overview":
        return reply(route, invitations)
    if path == "/rest/v1/admin_activity_log":
        return reply(route, activity)

    if path == "/functions/v1/accept-invite":
        if body.get("action") == "check":
            if body.get("token") == INVITE_TOKEN:
                return reply(route, {"valid": True, "email": EMPLOYEE["email"], "full_name": "Marcus Bell",
                                     "expires_at": iso(now + timedelta(hours=40))})
            return reply(route, {"valid": False, "reason": "expired",
                                 "message": "This invitation has expired. Ask your manager to resend it."})
        return reply(route, {"ok": True, "email": EMPLOYEE["email"]})
    if path == "/functions/v1/admin-invitations":
        if body.get("action") == "create":
            inv = {**invitations[0], "id": "10000000-0000-0000-0000-000000000009", "email": body["email"].strip().lower(),
                   "full_name": body.get("full_name", ""), "created_at": iso(now), "expires_at": iso(now + timedelta(hours=48))}
            invitations.insert(0, inv)
            return reply(route, {"invitation": inv, "link": f"{BASE}/accept-invite#token={'B' * 43}",
                                 "email": {"delivered": False, "reason": "not_configured"}})
        return reply(route, {"invitation": invitations[0], "link": f"{BASE}/accept-invite#token={'C' * 43}",
                             "email": {"delivered": True}})
    if path == "/functions/v1/admin-employees":
        return reply(route, {"link": f"{BASE}/reset-password#token={'D' * 43}", "email": {"delivered": True},
                             "expires_at": iso(now + timedelta(hours=24))})
    if path == "/functions/v1/password-reset":
        return reply(route, {"ok": True, "email_configured": True})
    print("UNMOCKED", req.method, req.url)
    return reply(route, {"message": "unmocked"}, 404)


# A stand-in for the device voices (headless browsers have none): it "speaks" each sentence in a moment.
SPEECH_STUB = """
  window.__spoken = []; window.__utterances = [];
  window.SpeechSynthesisUtterance = class { constructor(t) { Object.assign(this, { text: t, voice: null, lang: '',
    rate: 1, volume: 1, pitch: 1, onend: null, onerror: null }); } };
  const synth = { paused: false, speaking: false, timer: 0,
    getVoices: () => [{ name: 'Ava (Premium)', lang: 'en-US', voiceURI: 'ava-premium', default: true, localService: true },
                      { name: 'Paulina (Enhanced)', lang: 'es-MX', voiceURI: 'paulina', default: false, localService: true },
                      { name: 'Monica', lang: 'es-ES', voiceURI: 'monica', default: false, localService: true }],
    speak(u) { window.__spoken.push(u.text); window.__utterances.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.name });
      window.__lastRate = u.rate; this.speaking = true;
      this.timer = setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, 150); },
    cancel() { clearTimeout(this.timer); this.speaking = false; },
    pause() { this.paused = true; }, resume() { this.paused = false; },
    addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
"""


def run(page: Page, tag: str):
    LANG.clear()
    cert.update({"done": {0}, "passed": {0}, "answers": {}})
    onboard.update({"seen": False, "answers": dict.fromkeys(ANSWER_KEYS, ""), "completed": None, "video": dict(VIDEO_UPLOAD),
                    "furthest": 0.0, "progress_at": None, "video_done": None})
    errors: list[str] = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route(f"{API}/**", handle)
    page.add_init_script(SPEECH_STUB)
    thumb = (ROOT / "src" / "assets" / "furniture-source-logo.png").read_bytes()
    # The store website's product photos: a stand-in image, so the run doesn't depend on the store's image server.
    page.route("https://cdn11.bigcommerce.com/**", lambda r: r.fulfill(status=200, content_type="image/png", body=thumb))

    def shot(name):
        page.wait_for_timeout(350)
        page.screenshot(path=str(SHOTS / f"{tag}-{name}.png"), full_page=True)

    # Sign-in, wrong password, then the invite flow as a new employee.
    page.goto(f"{BASE}/")
    page.wait_for_url(re.compile(r".*/sign-in$"))
    inventory = page.get_by_role("link", name=re.compile("^Click to see inventory"))
    inventory.wait_for()  # the sign-in page loads lazily
    assert inventory.count() == 1, "the sign-in page should show one inventory link"
    assert inventory.get_attribute("href") == "https://millyhomefurniture.com/"
    # The entrance: the logo slides down, then each section slides in, and everything settles in place.
    assert page.locator(".enter-down:visible").count() == 1 and page.locator(".enter-x:visible").count() >= 6
    page.wait_for_function("document.getAnimations().every(a => a.playState === 'finished')", timeout=6000)
    shot("01-sign-in")
    page.goto(f"{BASE}/forgot-password")
    page.get_by_role("heading", name="Reset your password").wait_for()
    assert page.get_by_role("link", name=re.compile("see inventory")).count() == 0, "inventory link is for the sign-in page only"
    assert page.locator(".enter-x, .enter-down").count() == 0, "the entrance animation is for the sign-in page only"
    page.goto(f"{BASE}/sign-in")
    page.get_by_label("Work email").fill(EMPLOYEE["email"])
    page.get_by_label("Password", exact=True).fill("wrong-password-1")
    page.get_by_role("button", name="Sign in").click()
    page.get_by_text("That email and password don't match.").wait_for()

    page.goto(f"{BASE}/accept-invite#token={'Z' * 43}")
    page.get_by_text("This invitation has expired").wait_for()
    page.goto("about:blank")  # a fresh load, like opening the email link
    page.goto(f"{BASE}/accept-invite#token={INVITE_TOKEN}")
    page.get_by_role("heading", name="Create your account").wait_for()
    assert "#token" not in page.url, "token should be removed from the address bar"
    page.get_by_label("Create a password").fill("short")
    page.get_by_role("button", name="Create account and start training").click()
    page.get_by_text("Use at least 10 characters.").wait_for()
    shot("02-accept-invite")
    page.get_by_label("Create a password").fill("Sofa-Sale-2026")
    page.get_by_label("Confirm password").fill("Sofa-Sale-2026")
    page.get_by_role("button", name="Create account and start training").click()

    # First sign-in: My Sales Certifications, where the Introduction is the required first step.
    page.wait_for_url(re.compile(r".*/home$"))
    page.get_by_role("heading", name="My Sales Certifications").wait_for()
    intro_card = page.get_by_role("link", name=re.compile("^Introduction"))
    intro_card.wait_for()
    assert "start here" in (intro_card.get_attribute("aria-label") or "").lower()
    page.get_by_text("Unlocks when you finish the Introduction.").first.wait_for()
    assert page.get_by_role("link", name=re.compile("Bedroom Furniture")).count() == 0, "training is locked"
    shot("02-home-introduction")
    page.goto(f"{BASE}/certifications/bedroom")
    page.wait_for_url(re.compile(r".*/home$"))  # training waits for the Introduction
    page.get_by_text("Start with the Introduction.").wait_for()
    page.get_by_role("link", name=re.compile("^Introduction")).click()

    # The welcome page: the required video, and NEXT locked until it's all watched.
    page.wait_for_url(re.compile(r".*/introduction$"))
    page.get_by_role("heading", name="Welcome to the team!").wait_for()
    page.get_by_role("heading", name="A Personal Welcome From Our Owner").wait_for()
    page.get_by_text("Please watch the entire video to continue.").wait_for()
    next_button = page.get_by_role("button", name="Next")
    assert next_button.is_disabled(), "NEXT is locked until the video is watched"
    shot("02a-welcome")
    page.get_by_role("button", name="Play the welcome video").click()
    page.wait_for_function("document.querySelector('video') && document.querySelector('video').currentTime > 0.5")
    page.evaluate("document.querySelector('video').currentTime = 5")  # try to skip ahead
    page.get_by_text("Skipping ahead isn't available").wait_for()
    assert page.evaluate("document.querySelector('video').currentTime") < 3, "jumping ahead snaps back"
    page.evaluate("document.querySelector('video').playbackRate = 4")  # try to speed it up
    assert page.evaluate("document.querySelector('video').playbackRate") == 1
    shot("02a-welcome-video")
    page.get_by_text("Video complete. You can continue.").wait_for(timeout=20000)
    assert next_button.is_enabled()
    next_button.click()
    page.wait_for_url(re.compile(r".*/introduction/about-you$"))
    page.get_by_role("heading", name="Now tell me about yourself").wait_for()
    page.get_by_role("button", name="Complete introduction & start training").click()
    page.get_by_text("6 questions still need an answer.").wait_for()
    page.get_by_label("Tell us a little about yourself.").fill(SAMPLE_INTRO["about_me"])
    page.get_by_label("What are two of your favorite hobbies?").fill(SAMPLE_INTRO["hobbies"])
    page.get_by_text("Saved. You can come back and finish later.").wait_for()
    # Leaving and coming back: training is still locked, and the saved answers are still there.
    page.goto(f"{BASE}/home")
    page.get_by_role("link", name=re.compile("^Introduction.*Step 2 of 2")).click()
    page.wait_for_url(re.compile(r".*/introduction/about-you$"))
    page.get_by_label("Tell us a little about yourself.").wait_for()
    assert page.get_by_label("Tell us a little about yourself.").input_value() == SAMPLE_INTRO["about_me"]
    page.get_by_label("What do you usually enjoy doing on your days off?").fill(SAMPLE_INTRO["days_off"])
    page.get_by_label("What are some things you're passionate about?").fill(SAMPLE_INTRO["passions"])
    page.get_by_label("What's one interesting or fun fact about yourself?").fill(SAMPLE_INTRO["fun_fact"])
    page.get_by_label("What are you most looking forward to about joining our team?").fill(SAMPLE_INTRO["looking_forward"])
    shot("02b-about-you")
    page.get_by_role("button", name="Complete introduction & start training").click()
    page.wait_for_url(re.compile(r".*/certifications/bedroom/lessons/l-0$"))
    page.get_by_text("Welcome aboard! Your training starts here.").wait_for()
    shot("02c-first-lesson")
    page.goto(f"{BASE}/welcome")  # old address: the Introduction, now open to rewatch
    page.wait_for_url(re.compile(r".*/introduction$"))
    page.get_by_text("Watch any time").wait_for()
    assert page.get_by_role("button", name="Next").is_enabled()
    page.goto(f"{BASE}/home")
    page.get_by_role("link", name=re.compile("^Introduction.*Completed")).wait_for()
    page.get_by_role("heading", name="Welcome, Marcus").wait_for()
    page.get_by_role("heading", name="My Sales Certifications").wait_for()
    page.get_by_text("Member since").wait_for()
    shot("03-employee-home")

    # Certifications: category, a lesson, its knowledge check (one wrong answer), result and review.
    page.get_by_role("link", name=re.compile("Bedroom Furniture")).click()
    page.get_by_role("heading", name="Why you're not authorized yet").or_(page.get_by_text("Why you're not authorized yet")).first.wait_for()
    page.get_by_text("Assigned again by your manager").wait_for()
    shot("03a-cert-category")
    page.get_by_role("link", name=re.compile("Panel beds and sleigh beds")).click()
    page.get_by_role("heading", name="Panel beds and sleigh beds").wait_for()
    page.get_by_role("columnheader", name="Headboard").wait_for()  # the markdown table renders
    shot("03b-lesson")
    # Listening: the narrator reads the lesson aloud, highlights what it's reading, and has full controls.
    page.get_by_role("button", name="Listen to this lesson").click()
    player = page.get_by_role("region", name="Narration player")
    player.get_by_text(re.compile(r"Reading · part \d+ of \d+")).wait_for()
    page.locator(".narration-root [data-narrating]").first.wait_for()
    page.wait_for_function("window.__spoken.length >= 3")
    spoken = page.evaluate("window.__spoken.join(' ')")
    assert "**" not in spoken and "#" not in spoken, "the narrator reads words, not formatting"
    page.get_by_role("group", name="How do you want to learn?").get_by_role("button", name="Listen", exact=True).click()
    assert page.locator(".narration-root").get_attribute("data-narration") == "listen"
    player.get_by_role("button", name="Speed, volume and voice").click()
    player.get_by_role("button", name="1.3×").click()
    page.wait_for_function("window.__lastRate === 1.3")
    shot("03b-lesson-listening")
    player.get_by_role("button", name="Pause").click()
    player.get_by_text(re.compile(r"Paused · part")).wait_for()
    player.get_by_role("button", name="Resume").click()
    player.get_by_role("button", name="Replay from the beginning").click()
    player.get_by_role("button", name="Stop listening").click()
    player.wait_for(state="detached")
    assert page.locator(".narration-root [data-narrating]").count() == 0
    page.get_by_role("button", name="Mark lesson complete").click()
    page.get_by_role("link", name="Start").click()
    page.get_by_role("button", name="Start").click()
    for n in range(10):
        page.get_by_text(f"Question {n + 1} of 10").wait_for()
        radios = page.get_by_role("radio")
        radios.nth(1 if n == 0 else 0).check()
        page.get_by_text("Answer saved").wait_for()
        if n == 0:
            shot("03c-quiz")
        if n < 9:
            page.get_by_role("button", name="Next").click()
    page.get_by_role("button", name="Submit").click()
    page.get_by_role("dialog").get_by_role("button", name="Submit").click()
    page.get_by_text("90%").first.wait_for()  # one wrong out of 10
    page.get_by_role("heading", name="Passed").wait_for()
    shot("03d-result")
    page.get_by_role("button", name="Review missed questions").click()
    page.get_by_text("Missed question 1").wait_for()
    shot("03e-review")

    # Product Library (the store website's products): reading only, no quizzes, no prices.
    page.get_by_role("link", name="Product Library").first.click()
    page.get_by_role("heading", name="Product Library", exact=True).wait_for()
    assert page.get_by_role("heading", name="Browse by category").is_visible()
    for name in ["Sofas and loveseats", "Recliners, lift chairs and massage chairs", "Mattresses and adjustable bases", "Outdoor"]:
        page.get_by_role("heading", name=name, exact=True).wait_for()
    shot("04-library")
    page.get_by_role("link", name=re.compile("^Sectionals")).click()
    page.get_by_role("heading", name="What to know").wait_for()
    page.get_by_role("cell", name="Modular", exact=True).wait_for()
    shot("04a-library-category")
    page.get_by_role("link", name=re.compile("Albar Place Sectional")).click()
    page.get_by_role("heading", name="Albar Place Sectional", exact=True).wait_for()
    for heading in ["What you're selling", "Specifications", "Options", "Pieces", "Materials and construction",
                    "Features", "Care and warranty", "Not on the store page"]:
        page.get_by_role("heading", name=heading, exact=True).wait_for()
    page.get_by_role("rowheader", name="Item number").wait_for()
    page.get_by_role("cell", name="FS-95302").wait_for()
    assert page.get_by_role("radio").count() == 0, "the library must not contain quiz questions"
    assert not re.search(r"\$\s?\d", page.inner_text("main")), "the library must not show prices"
    page.get_by_role("button", name="Show photo 2").click()
    shot("04b-library-product")
    page.get_by_role("link", name=re.compile("Ambee")).click()
    page.get_by_role("heading", name="Ambee Sectional", exact=True).wait_for()
    page.goto(f"{BASE}/library/guide")
    page.get_by_role("heading", name="How a product page is organized").wait_for()
    page.get_by_role("heading", name="Reading item numbers").wait_for()
    shot("04c-library-guide")
    page.goto(f"{BASE}/library/sectionals/not-a-product")
    page.get_by_role("heading", name="That page isn't in the library").wait_for()
    page.goto(f"{BASE}/admin")
    page.wait_for_url(re.compile(r".*/home$"))  # employees can't open admin pages
    page.goto(f"{BASE}/sign-in")
    page.wait_for_url(re.compile(r".*/home$"))  # signed in: no sign-in page, so no inventory link
    page.get_by_role("heading", name="My Sales Certifications").wait_for()
    assert page.get_by_role("link", name=re.compile("see inventory")).count() == 0, "inventory link is for signed-out visitors"
    page.goto(f"{BASE}/account")
    page.get_by_role("heading", name="Your account").wait_for()
    shot("04-account")
    page.get_by_role("main").get_by_role("button", name="Sign out").click()
    page.wait_for_url(re.compile(r".*/sign-in$"))

    # Administrator.
    page.get_by_label("Work email").fill(ADMIN["email"])
    page.get_by_label("Password", exact=True).fill("Sofa-Sale-2026")
    page.get_by_role("button", name="Sign in").click()
    page.wait_for_url(re.compile(r".*/admin$"))
    page.get_by_text("Recent activity").wait_for()
    page.get_by_text("Marcus@furnituresourcefl.com accepted".lower()).first.wait_for()
    shot("05-admin-overview")

    page.goto(f"{BASE}/admin/invitations?new=1")
    page.get_by_label("Email").fill("New.Hire@FurnitureSourceFL.com")
    page.get_by_label("Name (optional)").fill("Jordan Price")
    page.get_by_role("button", name="Send invitation").click()
    page.get_by_text("Email isn't set up yet, so nothing was sent").wait_for()
    page.get_by_text("new.hire@furnituresourcefl.com").first.wait_for()
    shot("06-admin-invited")
    page.get_by_role("radio", name=re.compile("Expired")).click()
    page.get_by_text("lee@furnituresourcefl.com").wait_for()
    page.get_by_role("button", name="Revoke").first.click()
    page.get_by_role("dialog", name="Revoke invitation?").wait_for()
    shot("07-admin-revoke-dialog")
    page.get_by_role("dialog").get_by_role("button", name="Cancel").click()

    page.goto(f"{BASE}/admin/employees")
    page.get_by_text("Marcus Bell").wait_for()
    shot("08-admin-employees")
    page.get_by_text("Marcus Bell").click()
    page.get_by_role("button", name="Send password reset link").click()
    page.get_by_text("Reset link emailed to").wait_for()
    shot("09-admin-employee-detail")

    page.get_by_role("heading", name="Personal Introduction").wait_for()
    page.get_by_text(SAMPLE_INTRO["fun_fact"]).wait_for()

    page.goto(f"{BASE}/admin/onboarding")
    page.get_by_role("heading", name="Introduction video").wait_for()
    page.get_by_text("1 of 2 employees finished onboarding").wait_for()
    assert page.get_by_role("radio", name="Use a link").count() == 0, "links can't be tracked, so uploads only"
    shot("15-admin-onboarding")
    page.get_by_label("Choose a video file").set_input_files(str(VIDEO_FILE))
    page.get_by_text("Employees must watch all of it").wait_for()
    shot("16-admin-onboarding-upload")
    page.get_by_role("link", name=re.compile("Marcus Bell")).click()
    page.wait_for_url(re.compile(r".*/admin/employees/.*#introduction$"))
    page.get_by_text("Two favorite hobbies").wait_for()
    shot("17-admin-introduction")

    page.goto(f"{BASE}/admin/activity")
    page.get_by_text("Administrator account set up").wait_for()
    page.get_by_text("Marcus Bell finished onboarding and introduced themselves").first.wait_for()
    shot("10-admin-activity")

    page.goto(f"{BASE}/admin/certifications")
    page.get_by_role("heading", name="Authorization by employee").wait_for()
    page.get_by_text("Nobody can be certified in this category").wait_for()
    shot("11-admin-cert-matrix")
    page.get_by_role("button", name="Require retraining").first.click()
    page.get_by_role("dialog").wait_for()
    shot("12-admin-retraining-dialog")
    page.get_by_role("dialog").get_by_role("button", name="Cancel").click()
    page.get_by_role("link", name="Marcus Bell").click()
    page.get_by_role("heading", name="Complete training history").wait_for()
    shot("13-admin-employee-certs")
    page.get_by_role("button", name="Suspend authorization").click()
    page.get_by_role("dialog").get_by_role("button", name="Suspend Bedroom Furniture").click()
    page.get_by_text("Give a reason").or_(page.locator("textarea:invalid")).first.wait_for()
    page.get_by_role("dialog").get_by_label(re.compile("Reason")).fill("Customer complaint under review")
    page.get_by_role("dialog").get_by_role("button", name="Suspend Bedroom Furniture").click()
    page.get_by_text("Suspended Marcus Bell's authorization").wait_for()
    page.get_by_role("link", name=re.compile("Didn't pass|60%")).first.click()
    page.get_by_text("Correct answer").first.wait_for()
    shot("14-admin-attempt-review")
    page.goto(f"{BASE}/admin/lessons/l-2")
    page.get_by_text("Administrator preview").wait_for()
    page.goto(f"{BASE}/library")  # administrators can open the library too
    page.get_by_role("heading", name="Product Library", exact=True).wait_for()

    page.goto(f"{BASE}/forgot-password")
    page.wait_for_url(re.compile(r".*/admin$"))  # signed in: skip the public page

    # The deliberate wrong-password attempt shows up as one failed (400) request.
    bad = [e for e in errors if "favicon" not in e and "status of 400" not in e]
    if bad:
        raise AssertionError(f"[{tag}] console errors:\n" + "\n".join(bad))
    print(f"[{tag}] all screens OK")


def run_spanish(page: Page, tag: str):
    """An employee switches to Español: every screen, lesson, quiz and the narrator change, and the choice is saved."""
    cert.update({"done": {0}, "passed": {0}, "answers": {}})
    onboard.update({"seen": True, "answers": dict.fromkeys(ANSWER_KEYS, "x"), "completed": iso(now),
                    "video": dict(VIDEO_UPLOAD), "furthest": 0.0, "progress_at": None, "video_done": iso(now)})
    LANG.clear()
    errors: list[str] = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route(f"{API}/**", handle)
    page.add_init_script(SPEECH_STUB)
    thumb = (ROOT / "src" / "assets" / "furniture-source-logo.png").read_bytes()
    page.route("https://cdn11.bigcommerce.com/**", lambda r: r.fulfill(status=200, content_type="image/png", body=thumb))

    def shot(name):
        page.wait_for_timeout(350)
        page.screenshot(path=str(SHOTS / f"{tag}-es-{name}.png"), full_page=True)

    def no_missing():
        missing = page.evaluate("[...(window.__i18nMissing || [])]")
        assert not missing, f"interface text shown in English while in Español: {missing}"

    # Signed out: the switch is on the sign-in page, works at once, and is kept until sign-in.
    page.goto(f"{BASE}/sign-in")
    page.get_by_role("heading", name="Sign in").wait_for()
    page.get_by_role("button", name="Español").first.click()
    page.get_by_role("heading", name="Iniciar sesión").wait_for()
    assert page.evaluate("document.documentElement.lang") == "es"
    shot("01-sign-in")
    page.get_by_label("Correo del trabajo").fill(EMPLOYEE["email"])
    page.get_by_label("Contraseña", exact=True).fill("Sofa-Sale-2026")
    page.get_by_role("button", name="Iniciar sesión").click()
    page.wait_for_url(re.compile(r".*/home$"))
    page.get_by_role("heading", name="Mis certificaciones de ventas").wait_for()
    page.wait_for_function("true")
    for _ in range(20):
        if LANG.get(EMPLOYEE["id"]) == "es":
            break
        page.wait_for_timeout(100)
    assert LANG.get(EMPLOYEE["id"]) == "es", "the choice made before signing in is saved to the account"
    page.get_by_text(ES["categories"]["bedroom"]["name"]).first.wait_for()
    shot("02-home")
    no_missing()

    # A lesson: Spanish text, Spanish picture captions on the same photos, read aloud by a Spanish voice.
    page.goto(f"{BASE}/certifications/bedroom/lessons/l-1")
    page.get_by_role("heading", name=ES["lessons"][B_LESSONS[1]["key"]]["title"]).wait_for()
    page.get_by_text("Lección 2 de 14").first.wait_for()
    page.get_by_text("Paneles planos enmarcados en el cabecero", exact=False).first.wait_for()
    assert page.get_by_text("not translated yet", exact=False).count() == 0
    assert page.locator("img[src*='bed-platform'], img[alt]").count() > 0
    page.get_by_role("button", name="Escuchar esta lección").click()
    player = page.get_by_role("region", name="Reproductor de narración")
    page.wait_for_function("window.__utterances.length >= 2")
    said = page.evaluate("window.__utterances")
    assert all(u["lang"].startswith("es") for u in said), f"Spanish lessons are read in Spanish: {said[:2]}"
    assert said[0]["voice"] == "Paulina (Enhanced)", f"a Latin American voice is preferred: {said[0]}"
    shot("03-lesson")
    player.get_by_role("button", name="Dejar de escuchar").click()
    player.wait_for(state="detached")
    no_missing()

    # Its knowledge check, in Spanish.
    page.get_by_role("button", name="Marcar la lección como terminada").click()
    page.get_by_role("link", name="Empezar").click()
    page.get_by_role("button", name="Empezar").click()
    page.get_by_text("Pregunta 1 de 10").wait_for()
    first_q = QUESTIONS[B_CHECKS[B_LESSONS[1]["key"]]["key"]][0]["key"]
    page.get_by_text(ES["questions"][first_q]["q"]).first.wait_for()
    page.get_by_role("radio").first.check()
    page.get_by_text("Respuesta guardada").wait_for()
    shot("04-quiz")
    no_missing()

    # The Product Library and account settings.
    page.goto(f"{BASE}/library")
    page.get_by_role("heading", name="Biblioteca de productos", exact=True).wait_for()
    shot("05-library")
    page.goto(f"{BASE}/account")
    assert page.get_by_role("button", name="Español").first.get_attribute("aria-pressed") == "true"
    no_missing()

    # Back to English from the header: immediate, and saved.
    page.get_by_role("button", name="English").first.click()
    page.get_by_role("heading", name="Account").wait_for()
    for _ in range(20):
        if LANG.get(EMPLOYEE["id"]) == "en":
            break
        page.wait_for_timeout(100)
    assert LANG.get(EMPLOYEE["id"]) == "en"
    assert page.evaluate("document.documentElement.lang") == "en"

    # An administrator in Español: the dashboard and the translation report.
    page.get_by_role("button", name="Sign out").first.click()
    page.wait_for_url(re.compile(r".*/sign-in$"))
    LANG[ADMIN["id"]] = "es"
    page.get_by_label("Work email").fill(ADMIN["email"])
    page.get_by_label("Password", exact=True).fill("Sofa-Sale-2026")
    page.get_by_role("button", name="Sign in").click()
    page.wait_for_url(re.compile(r".*/admin$"))
    page.get_by_text("Así va tu equipo.").wait_for()
    assert page.evaluate("document.documentElement.lang") == "es", "the account's saved language is used at sign-in"
    page.goto(f"{BASE}/admin/translations")
    page.get_by_role("heading", name="Traducciones al español").wait_for()
    page.get_by_text("El inglés cambió después de traducirse").wait_for()
    shot("06-translations")
    no_missing()

    bad = [e for e in errors if "favicon" not in e]
    if bad:
        raise AssertionError(f"[{tag} es] console errors:\n" + "\n".join(bad))
    print(f"[{tag}] Español OK")


def main():
    SHOTS.mkdir(parents=True, exist_ok=True)
    server = subprocess.Popen(["npx", "vite", "preview", "--port", "4319", "--strictPort"], cwd=ROOT,
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(2.5)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for tag, opts in {
                "phone": {"viewport": {"width": 390, "height": 844}, "device_scale_factor": 2, "is_mobile": True,
                          "has_touch": True},
                "desktop": {"viewport": {"width": 1280, "height": 820}},
            }.items():
                context = browser.new_context(**opts)
                page = context.new_page()
                try:
                    run(page, tag)
                    context.close()
                    context = browser.new_context(**opts)
                    page = context.new_page()
                    run_spanish(page, tag)
                except Exception:
                    page.screenshot(path=str(SHOTS / f"{tag}-FAILED.png"), full_page=True)
                    print(f"[{tag}] failed at {page.url}")
                    raise
                context.close()
            browser.close()
    finally:
        server.terminate()


if __name__ == "__main__":
    try:
        main()
    except AssertionError as e:
        print(e)
        sys.exit(1)
