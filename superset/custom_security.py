import psycopg2
import hashlib
import hmac
import time
import urllib.parse
from datetime import datetime, timedelta
from flask import redirect, flash, request, session, jsonify
from flask_appbuilder.security.views import AuthDBView, expose
from superset.security import SupersetSecurityManager
from flask_login import login_user, logout_user, current_user
import socket
import user_agents
import pytz
import httpagentparser

SUPERSET_SECRET_KEY = "ViSLRY6QYWEf7srtlACiZ0j7yOYDeL1mXeGRx4NfDoM"

DB_CONFIG = {
    "dbname": "pragyan_bi",
    "user": "postgres",
    "password": "Cloud#$1110",
    "host": "10.194.92.118",
    "port": "5432",
}

def get_client_ip():
    if 'X-Real-IP' in request.headers:
        return request.headers.get('X-Real-IP')
    elif 'X-Forwarded-For' in request.headers:
        return request.headers.getlist('X-Forwarded-For')[0]
    return request.remote_addr

def get_ip_address():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

def get_browser_info():
    ua_string = request.headers.get('User-Agent', '')
    ua = user_agents.parse(ua_string)
    browser = ua.browser.family or "Unknown"
    os = ua.os.family or "Unknown"
    if "Macintosh" in ua_string or "Mac OS X" in ua_string:
        os = "macOS"
    from user_agents import parse
    ua = parse(ua_string)
    device = (
        "Desktop" if ua.is_pc else
        "Mobile" if ua.is_mobile else
        "Tablet" if ua.is_tablet else
        "Bot" if ua.is_bot else
        "Unknown"
    )
    return browser, os, device

def log_login(username, client_ip, server_ip):
    try:
        browser, os, device = get_browser_info()
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        
        ist_time = datetime.now(pytz.timezone("Asia/Kolkata")).strftime('%Y-%m-%d %H:%M:%S')

        cur.execute("""
            INSERT INTO user_login_logs (username, client_ip, server_ip, login_time, browser, os, device)
            VALUES (%s, %s, %s, %s, %s, %s, %s);
        """, (username, client_ip, server_ip, ist_time, browser, os, device))
        
        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Login logging error: {e}")

def log_logout(username):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        
        ist_time = datetime.now(pytz.timezone("Asia/Kolkata")).strftime('%Y-%m-%d %H:%M:%S')

        cur.execute("""
            UPDATE user_login_logs
            SET logout_time = %s
            WHERE id = (
                SELECT id FROM user_login_logs
                WHERE username = %s AND logout_time IS NULL
                ORDER BY login_time DESC
                LIMIT 1
            );
        """, (ist_time, username))
        
        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Logout logging error: {e}")


def fetch_user_credentials(email):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute("SELECT username, password FROM ab_user WHERE email = %s;", (email,))
        result = cursor.fetchone()
        cursor.close()
        conn.close()
        return result if result else None
    except Exception as e:
        print(f"Error retrieving user credentials: {e}")
        return None

def verify_hmac_token(email, token, salt):
    try:
        current_time = int(time.time())
        if abs(current_time - int(salt)) > 7:
            return False
        message = f"{email}:{salt}".encode()
        secret_bytes = SUPERSET_SECRET_KEY.encode()
        expected_signature = hmac.new(secret_bytes, message, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected_signature, token)
    except Exception as e:
        print(f"Token verification error: {e}")
        return False

class CustomAuthDBView(AuthDBView):
    login_template = 'appbuilder/general/security/login_db.html'

    @expose('/login/', methods=['GET', 'POST'])
    def login(self):
        email = request.args.get('username')
        token = request.args.get('token')
        salt = request.args.get('salt')

        if not email or not token or not salt:
            return redirect("/")

        decoded_email = urllib.parse.unquote(email)

        if not verify_hmac_token(decoded_email, token, salt):
            return redirect("/")

        credentials = fetch_user_credentials(decoded_email)

        if credentials:
            username, _ = credentials
            user = self.appbuilder.sm.find_user(username)

            if user:
                login_user(user, remember=False)
                session.permanent = True
                session["user_agent"] = request.headers.get("User-Agent")
                session["user_ip"] = request.remote_addr
                session["login_time"] = datetime.utcnow().timestamp()
                log_login(username, get_client_ip(), get_ip_address())
                return redirect("/")
            else:
                flash(f"User {username} not found.", "danger")
        else:
            flash(f"No credentials found for email {decoded_email}.", "danger")
        return redirect("/")

    @expose('/logout/')
    def logout(self):
        username = current_user.username if current_user.is_authenticated else session.get("username")
        log_logout(username)
        session.clear()
        logout_user()
        response = redirect("/")
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response

class CustomSecurityManager(SupersetSecurityManager):
    authdbview = CustomAuthDBView

    def __init__(self, appbuilder):
        super(CustomSecurityManager, self).__init__(appbuilder)

        @appbuilder.app.before_request
        def enforce_session_security():
            if current_user.is_authenticated:
                session_ua = session.get("user_agent")
                session_ip = session.get("user_ip")
                current_ua = request.headers.get("User-Agent")
                current_ip = request.remote_addr

                # Invalidate if fingerprint changes
                if session_ua != current_ua or session_ip != current_ip:
                    session.clear()
                    logout_user()
                    return redirect("/")

                # Optional time-based expiry
                login_time = session.get("login_time")
                if login_time:
                    now = datetime.utcnow().timestamp()
                    if now - login_time > 14400:  # 4 hours
                    # if now - login_time > 120:  # 2 Minutes
                        session.clear()
                        logout_user()
                        if "application/json" in request.headers.get("Accept", ""):
                            return jsonify({"error": "Session expired"}), 401
                        return redirect("/?session_expired=1")

        @appbuilder.app.before_request
        def redirect_unauthenticated_api_browser_requests():
            if request.path.startswith("/api/") and not current_user.is_authenticated:
                if "text/html" in request.headers.get("Accept", ""):
                    return redirect("/")
                else:
                    return jsonify({"error": "Unauthorized"}), 401

        @appbuilder.app.after_request
        def apply_no_cache(response):
            response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
            response.headers["Pragma"] = "no-cache"
            response.headers["Expires"] = "0"
            return response
