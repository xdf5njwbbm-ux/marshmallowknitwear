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
        return reply(route, [person] if person else [])
    if path == "/rest/v1/rpc/admin_dashboard_stats":
        return reply(route, {"total_employees": 2, "active_employees": 1, "deactivated_employees": 1,
                             "signed_in_last_7_days": 1, "never_signed_in": 0, "pending_invitations": 1,
                             "expired_invitations": 1, "accepted_invitations": 1, "revoked_invitations": 0})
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


def run(page: Page, tag: str):
    errors: list[str] = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route(f"{API}/**", handle)

    def shot(name):
        page.wait_for_timeout(350)
        page.screenshot(path=str(SHOTS / f"{tag}-{name}.png"), full_page=True)

    # Sign-in, wrong password, then the invite flow as a new employee.
    page.goto(f"{BASE}/")
    page.wait_for_url(re.compile(r".*/sign-in$"))
    shot("01-sign-in")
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
    page.wait_for_url(re.compile(r".*/home$"))
    page.get_by_role("heading", name="Welcome, Marcus").wait_for()
    shot("03-employee-home")
    page.goto(f"{BASE}/admin")
    page.wait_for_url(re.compile(r".*/home$"))  # employees can't open admin pages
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

    page.goto(f"{BASE}/admin/activity")
    page.get_by_text("Administrator account set up").wait_for()
    shot("10-admin-activity")

    page.goto(f"{BASE}/forgot-password")
    page.wait_for_url(re.compile(r".*/admin$"))  # signed in: skip the public page

    # The deliberate wrong-password attempt shows up as one failed (400) request.
    bad = [e for e in errors if "favicon" not in e and "status of 400" not in e]
    if bad:
        raise AssertionError(f"[{tag}] console errors:\n" + "\n".join(bad))
    print(f"[{tag}] all screens OK")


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
