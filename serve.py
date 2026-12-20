"""Local-only backend for the portfolio and its temporary client portal.

Run with: python serve.py

Everything stays on 127.0.0.1. Passwords are PBKDF2-hashed, sessions are
server-side cookies, content is shared from SQLite, and sensitive admin
fields are encrypted at rest with Windows DPAPI where available.
"""

import base64
import hashlib
import hmac
import html
import json
import re
import secrets
import smtplib
import sqlite3
import ssl
import threading
import time
from datetime import datetime, timezone
from email.message import EmailMessage
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

import dpapi

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "portal.db"

ALLOWED = {
    "/",
    "/index.html",
    "/styles.css",
    "/app.js",
    "/theme-init.js",
    "/content.json",
    "/maintenance.html",
    "/maintenance.css",
    "/about-portrait.jpeg",
    "/logo.jpeg",
    "/logo-cream.png",
    "/logo-burgundy.png",
    "/project-brand-identity.jpeg",
    "/project-web-frontend.jpeg",
    "/project-graphics.jpeg",
    "/about-gallery-1.jpeg",
    "/about-gallery-2.jpeg",
}

CSP = "; ".join(
    [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "media-src 'self' data: https:",
        "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
        "connect-src 'self'",
    ]
)

HEADERS = {
    "Content-Security-Policy": CSP,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cache-Control": "no-store",
}

PUBLIC_PAGES = {"/", "/index.html"}

ADMIN_SESSION_HOURS = 8
CLIENT_SESSION_HOURS = 12
PBKDF2_ROUNDS = 210_000
COPY_KEYS = (
    "eyebrow", "title", "subtitle", "emailLabel", "codeLabel", "buttonLabel",
    "demoNote", "invalidMessage", "accessNote", "closedTitle", "closedMessage",
    "logoutLabel", "backLabel",
)

_attempts = {}
_attempts_lock = threading.Lock()


# ---------------------------------------------------------------------------
# Storage + password helpers (also imported by setup_admin.py)
# ---------------------------------------------------------------------------
def db():
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with db() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                pass_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS clients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                pass_hash TEXT NOT NULL,
                enabled INTEGER NOT NULL DEFAULT 1,
                order_title TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'In progress',
                progress INTEGER NOT NULL DEFAULT 0,
                updated TEXT NOT NULL DEFAULT '',
                delivery TEXT NOT NULL DEFAULT '',
                message TEXT NOT NULL DEFAULT '',
                bank_details TEXT NOT NULL DEFAULT '',
                login_count INTEGER NOT NULL DEFAULT 0,
                last_login_at TEXT NOT NULL DEFAULT '',
                last_login_ip TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS milestones (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                client_id INTEGER NOT NULL,
                position INTEGER NOT NULL,
                label TEXT NOT NULL,
                state TEXT NOT NULL DEFAULT 'todo'
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                kind TEXT NOT NULL,
                user_id INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS content (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                data TEXT NOT NULL,
                customized INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
            """
        )
        columns = {row[1] for row in connection.execute("PRAGMA table_info(clients)").fetchall()}
        if "delivery" not in columns:
            connection.execute("ALTER TABLE clients ADD COLUMN delivery TEXT NOT NULL DEFAULT ''")
        connection.execute(
            "INSERT OR IGNORE INTO settings(key, value) VALUES('maintenance', '0')"
        )
        connection.execute(
            "INSERT OR IGNORE INTO settings(key, value) VALUES('maintenanceMessage', ?)",
            ("The site is getting a little care and will be back shortly.",),
        )
        if not connection.execute("SELECT 1 FROM content WHERE id=1").fetchone():
            default = json.loads((ROOT / "content.json").read_text(encoding="utf-8"))
            connection.execute(
                "INSERT INTO content(id, data, customized) VALUES(1, ?, 0)",
                (json.dumps(default),),
            )


def utcnow():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def hash_password(password):
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", str(password).encode("utf-8"), salt, PBKDF2_ROUNDS)
    return "pbkdf2_sha256${}${}${}".format(
        PBKDF2_ROUNDS,
        base64.b64encode(salt).decode("ascii"),
        base64.b64encode(digest).decode("ascii"),
    )


def verify_password(password, stored):
    try:
        algorithm, rounds, salt, expected = str(stored).split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        digest = hashlib.pbkdf2_hmac(
            "sha256", str(password).encode("utf-8"), base64.b64decode(salt), int(rounds)
        )
        return hmac.compare_digest(base64.b64encode(digest).decode("ascii"), expected)
    except (ValueError, TypeError):
        return False


def default_client_password(email):
    """New clients get a local password derived from their email, never shown in the console."""
    local = str(email).split("@", 1)[0].strip() or "client"
    return f"{local}2026"


def create_session(kind, user_id, hours):
    token = secrets.token_urlsafe(36)
    with db() as connection:
        connection.execute(
            "INSERT INTO sessions(token, kind, user_id, expires_at, created_at) VALUES(?,?,?,?,?)",
            (token, kind, user_id, int(time.time()) + hours * 3600, utcnow()),
        )
    return token


def session_row(token, kind):
    if not token:
        return None
    with db() as connection:
        return connection.execute(
            "SELECT * FROM sessions WHERE token=? AND kind=? AND expires_at>?",
            (token, kind, int(time.time())),
        ).fetchone()


def delete_session(token, kind=None):
    if not token:
        return
    with db() as connection:
        if kind:
            connection.execute("DELETE FROM sessions WHERE token=? AND kind=?", (token, kind))
        else:
            connection.execute("DELETE FROM sessions WHERE token=?", (token,))


def get_content():
    with db() as connection:
        row = connection.execute("SELECT data, customized FROM content WHERE id=1").fetchone()
    if not row["customized"]:
        # content.json is the owner-editable source until an admin writes to the store.
        default = json.loads((ROOT / "content.json").read_text(encoding="utf-8"))
        return default, False
    return json.loads(row["data"]), True


def save_content(data):
    with db() as connection:
        connection.execute(
            "UPDATE content SET data=?, customized=1 WHERE id=1",
            (json.dumps(data),),
        )


def reset_content():
    default = json.loads((ROOT / "content.json").read_text(encoding="utf-8"))
    with db() as connection:
        connection.execute("UPDATE content SET data=?, customized=0 WHERE id=1", (json.dumps(default),))
    return default


def get_setting(key, default=""):
    with db() as connection:
        row = connection.execute("SELECT value FROM settings WHERE key=?", (key,)).fetchone()
    return row["value"] if row else default


def set_setting(key, value):
    with db() as connection:
        connection.execute(
            "INSERT INTO settings(key, value) VALUES(?,?) "
            "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            (key, str(value)),
        )


def clean_header(value):
    """Flatten user text so it can never inject extra mail headers."""
    return re.sub(r"[\r\n]+", " ", str(value or "")).strip()


def email_settings():
    """SMTP settings for sending enquiry mail, without ever exposing the password."""
    content, _ = get_content()
    default_sender = (content.get("meta") or {}).get("email") or "visualsbyadhi@gmail.com"
    host = get_setting("smtpHost", "smtp.gmail.com").strip() or "smtp.gmail.com"
    user = get_setting("smtpUser", default_sender).strip() or default_sender
    sender = get_setting("smtpFrom", user).strip() or user
    port = get_setting("smtpPort", "587").strip() or "587"
    try:
        port_number = int(port)
    except ValueError:
        port_number = 587
    return {
        "host": host,
        "port": port_number,
        "user": user,
        "from": sender,
        "hasPassword": bool(get_setting("smtpPass", "")),
        "configured": bool(host and user and sender and get_setting("smtpPass", "")),
    }


def smtp_connection():
    settings = email_settings()
    if not settings["configured"]:
        raise ValueError(
            "Email delivery isn't set up yet. Add your Gmail app password in "
            "Admin → Email delivery, then try again."
        )
    smtp = smtplib.SMTP(settings["host"], settings["port"], timeout=20)
    smtp.ehlo()
    smtp.starttls(context=ssl.create_default_context())
    smtp.ehlo()
    smtp.login(settings["user"], dpapi.decrypt(get_setting("smtpPass", "")))
    return smtp, settings


def send_mail(smtp, settings, to, subject, body, reply_to=""):
    message = EmailMessage()
    message["Subject"] = clean_header(subject)
    message["From"] = clean_header(settings["from"])
    message["To"] = clean_header(to)
    if reply_to:
        message["Reply-To"] = clean_header(reply_to)
    message.set_content(str(body))
    smtp.send_message(message)


def deliver_enquiry(name, email, service, budget, other):
    """Reply to the visitor from the owner's address, and notify the owner too."""
    smtp, settings = smtp_connection()
    service_line = f"Other — {other}" if service == "Other…" else service
    details = "\n".join([
        f"Name: {name}",
        f"Email: {email}",
        f"Service needed: {service_line}",
        f"Estimated budget: {budget}",
    ])
    reply_body = "\n".join([
        f"Hi {name},",
        "",
        "Thanks for reaching out. I've received your project enquiry and will get back to you shortly.",
        "",
        "Here's what you sent:",
        details,
        "",
        "— Adhiraj Singh Rathore",
        "visualsbyadhi",
    ])
    notice_body = "\n".join([
        "A new project enquiry came in:",
        "",
        details,
        "",
        f"Reply to: {email}",
    ])
    with smtp:
        send_mail(
            smtp, settings, email,
            f"Thanks for your enquiry — {service}",
            reply_body,
            reply_to=settings["from"],
        )
        send_mail(
            smtp, settings, settings["from"],
            f"New project enquiry — {service}",
            notice_body,
            reply_to=email,
        )


def send_test_email():
    settings = email_settings()
    smtp, settings = smtp_connection()
    with smtp:
        send_mail(
            smtp, settings, settings["from"],
            "visualsbyadhi — email delivery test",
            "If you can read this, enquiry mail is set up correctly.\n\n— visualsbyadhi",
        )


def maintenance_state():
    return {
        "enabled": get_setting("maintenance", "0") == "1",
        "message": get_setting(
            "maintenanceMessage", "The site is getting a little care and will be back shortly."
        ),
    }


def portal_copy(content):
    source = content.get("clientPortal") or {}
    result = {key: source.get(key, "") for key in COPY_KEYS}
    meta = content.get("meta") or {}
    result["logoOnDark"] = meta.get("logoOnDark", "")
    result["logoOnLight"] = meta.get("logoOnLight", "")
    return result


def milestones_for(client_id):
    with db() as connection:
        rows = connection.execute(
            "SELECT label, state FROM milestones WHERE client_id=? ORDER BY position", (client_id,)
        ).fetchall()
    return [{"label": row["label"], "state": row["state"]} for row in rows]


def client_payload(row, include_bank=False):
    payload = {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"],
        "enabled": bool(row["enabled"]),
        "orderTitle": row["order_title"],
        "status": row["status"],
        "progress": row["progress"],
        "updated": row["updated"],
        "delivery": row["delivery"],
        "message": row["message"],
        "loginCount": row["login_count"],
        "lastLogin": row["last_login_at"],
        "lastLoginIp": row["last_login_ip"],
        "milestones": milestones_for(row["id"]),
    }
    if include_bank:
        payload["bankDetails"] = dpapi.decrypt(row["bank_details"])
    return payload


def replace_milestones(connection, client_id, milestones):
    connection.execute("DELETE FROM milestones WHERE client_id=?", (client_id,))
    for position, item in enumerate(milestones or []):
        if not isinstance(item, dict):
            continue
        state = item.get("state") if item.get("state") in ("done", "active", "todo") else "todo"
        connection.execute(
            "INSERT INTO milestones(client_id, position, label, state) VALUES(?,?,?,?)",
            (client_id, position, str(item.get("label", ""))[:200], state),
        )


# ---------------------------------------------------------------------------
# HTTP handler
# ---------------------------------------------------------------------------
class PortfolioHandler(SimpleHTTPRequestHandler):
    server_version = "AuroraLocal/1.0"

    def log_message(self, fmt, *args):
        pass  # keep the console quiet

    def end_headers(self):
        for name, value in HEADERS.items():
            self.send_header(name, value)
        super().end_headers()

    # -- primitives ----------------------------------------------------------
    def send_bytes(self, status, body=b"", content_type="application/json; charset=utf-8", headers=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        for name, value in (headers or {}).items():
            self.send_header(name, value)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def send_json(self, obj, status=200, headers=None):
        self.send_bytes(status, json.dumps(obj).encode("utf-8"), headers=headers)

    def read_json(self, limit=5_000_000):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except (TypeError, ValueError):
            return None
        if length <= 0 or length > limit:
            return None
        try:
            return json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None

    def cookie(self, name):
        jar = SimpleCookie()
        try:
            jar.load(self.headers.get("Cookie", ""))
        except Exception:
            return None
        morsel = jar.get(name)
        return morsel.value if morsel else None

    def set_cookie(self, name, token, hours):
        return (
            f"{name}={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age={int(hours * 3600)}"
        )

    def clear_cookie(self, name):
        return f"{name}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0"

    def admin_id(self):
        session = session_row(self.cookie("admin_session"), "admin")
        return session["user_id"] if session else None

    def client_session(self):
        return session_row(self.cookie("client_session"), "client")

    def csrf_ok(self):
        return self.headers.get("X-CSRF") == "1"

    def rate_ok(self, kind):
        key = (kind, self.client_address[0] if self.client_address else "?")
        now = time.time()
        with _attempts_lock:
            hits = [t for t in _attempts.get(key, []) if now - t < 600]
            if len(hits) >= 8:
                _attempts[key] = hits
                return False
            hits.append(now)
            _attempts[key] = hits
        return True

    # -- routing -------------------------------------------------------------
    def do_HEAD(self):
        self.route(static=True)

    def do_GET(self):
        self.route(static=True)

    def do_POST(self):
        self.route()

    def do_PUT(self):
        self.route()

    def send_maintenance(self):
        state = maintenance_state()
        template = (ROOT / "maintenance.html").read_text(encoding="utf-8")
        page = template.replace("{{MESSAGE}}", html.escape(state["message"]))
        return self.send_bytes(503, page.encode("utf-8"), "text/html; charset=utf-8")

    def route(self, static=False):
        path = urlparse(self.path).path
        down = maintenance_state()["enabled"]
        if not path.startswith("/api/"):
            if static and path in ALLOWED:
                if down and path in PUBLIC_PAGES:
                    return self.send_maintenance()
                return super().do_GET() if self.command == "GET" else super().do_HEAD()
            return self.send_bytes(404, b"Not Found", "text/plain; charset=utf-8")

        if down and path != "/api/maintenance" and not path.startswith("/api/admin/"):
            return self.send_json(
                {"maintenance": True, "error": maintenance_state()["message"]}, 503
            )

        if self.command == "GET":
            return self.api_get(path)
        if self.command == "POST":
            return self.api_post(path)
        if self.command == "PUT":
            return self.api_put(path)
        return self.send_bytes(405, b"Method Not Allowed", "text/plain; charset=utf-8")

    # -- GET -----------------------------------------------------------------
    def api_get(self, path):
        if path == "/api/maintenance":
            return self.send_json(maintenance_state())

        if path == "/api/content":
            content, customized = get_content()
            return self.send_json({"content": content, "customized": customized})

        # Private/client/admin data endpoints are not publicly accessible.
        return self.send_json({"error": "Not found"}, 404)

    # -- POST ----------------------------------------------------------------
    def api_post(self, path):
        # No public POST API. Admin/client/enquiry/signup endpoints are not exposed.
        return self.send_json({"error": "Not found"}, 404)

    # -- PUT -----------------------------------------------------------------
    def api_put(self, path):
        # Public visitors cannot modify website content or access management APIs.
        return self.send_json({"error": "Not found"}, 404)


def main():
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", 4173), PortfolioHandler)
    print("Portfolio + backend: http://127.0.0.1:4173 (local only)")
    if dpapi.available():
        print("Sensitive fields:    encrypted at rest with Windows DPAPI")
    else:
        print("Sensitive fields:    NOT encrypted (DPAPI unavailable)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
