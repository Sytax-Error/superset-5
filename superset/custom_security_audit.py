# import psycopg2
# import hashlib
# import hmac
# import time
# import urllib.parse
# from datetime import datetime, timedelta

# from flask import redirect, flash, request, session, after_this_request
# from flask_appbuilder.security.views import AuthDBView
# from superset.security import SupersetSecurityManager
# from flask_appbuilder.security.views import expose
# from flask_login import login_user, logout_user, current_user
# import socket
# # from user_agents import parse as ua_parse
# import user_agents


# # Superset Secret Key for HMAC generation (change this!)
# SUPERSET_SECRET_KEY = "ViSLRY6QYWEf7srtlACiZ0j7yOYDeL1mXeGRx4NfDoM"

# # PostgreSQL DB config (update as per your DB)
# DB_CONFIG = {
#     "dbname": "pragyan_bi",
#     "user": "postgres",
#     "password": "Cloud#$1110",
#     "host": "10.194.92.118",
#     "port": "5432",
# }


# def get_client_ip():
#     if 'X-Real-IP' in request.headers:
#         return request.headers.get('X-Real-IP')
#     elif 'X-Forwarded-For' in request.headers:
#         return request.headers.getlist('X-Forwarded-For')[0]
#     return request.remote_addr


# def get_ip_address():
#     try:
#         s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
#         s.connect(('8.8.8.8', 80))
#         ip = s.getsockname()[0]
#         s.close()
#         return ip
#     except Exception:
#         return "127.0.0.1"



# # Parse browser/device info
# def get_browser_info():
#     ua_string = request.headers.get('User-Agent', '')
#     ua = user_agents.parse(ua_string)

#     browser = ua.browser.family or "Unknown"
#     os = ua.os.family or "Unknown"
#     device = (
#         "Desktop" if ua.is_pc else
#         "Mobile" if ua.is_mobile else
#         "Tablet" if ua.is_tablet else
#         "Bot" if ua.is_bot else
#         "Unknown"
#     )
#     return browser, os, device


# def log_login(username, client_ip, server_ip):
#     try:
#         browser, os, device = get_browser_info()
#         print("Inserting login record:")
#         print(f"username={username}, client_ip={client_ip}, server_ip={server_ip}, browser={browser}, os={os}, device={device}")

#         conn = psycopg2.connect(**DB_CONFIG)
#         cur = conn.cursor()
#         cur.execute("""
#             INSERT INTO user_login_logs (username, client_ip, server_ip, login_time, browser, os, device)
#             VALUES (%s, %s, %s, NOW(), %s, %s, %s);
#         """, (username, client_ip, server_ip, browser, os, device))
#         conn.commit()
#         cur.close()
#         conn.close()
#         print("Insert success.")
#     except Exception as e:
#         print(f"Login logging error: {e}")


# def log_logout(username):
#     try:
#         conn = psycopg2.connect(**DB_CONFIG)
#         cur = conn.cursor()
#         cur.execute("""
#             UPDATE user_login_logs
#             SET logout_time = NOW()
#             WHERE id = (
#                 SELECT id FROM user_login_logs
#                 WHERE username = %s AND logout_time IS NULL
#                 ORDER BY login_time DESC
#                 LIMIT 1
#             );
#         """, (username,))
#         conn.commit()
#         cur.close()
#         conn.close()
#     except Exception as e:
#         print(f"Logout logging error: {e}")


# def fetch_user_credentials(email):
#     """Fetch user credentials from PostgreSQL"""
#     try:
#         conn = psycopg2.connect(**DB_CONFIG)
#         cursor = conn.cursor()
#         cursor.execute("SELECT username, password FROM ab_user WHERE email = %s;", (email,))
#         result = cursor.fetchone()
#         cursor.close()
#         conn.close()
#         return result if result else None
#     except Exception as e:
#         print(f"Error retrieving user credentials: {e}")
#         return None


# def verify_hmac_token(email, token, salt):
#     """Verify short-lived (7s) HMAC token"""
#     try:
#         current_time = int(time.time())
#         if abs(current_time - int(salt)) > 7:
#             print("Token expired!")
#             return False

#         message = f"{email}:{salt}".encode()
#         secret_bytes = SUPERSET_SECRET_KEY.encode()
#         expected_signature = hmac.new(secret_bytes, message, hashlib.sha256).hexdigest()

#         return hmac.compare_digest(expected_signature, token)
#     except Exception as e:
#         print(f"Token verification error: {e}")
#         return False


# # ✅ Custom Login View
# class CustomAuthDBView(AuthDBView):
#     login_template = 'appbuilder/general/security/login_db.html'

#     @expose('/login/', methods=['GET', 'POST'])
#     def login(self):
#         email = request.args.get('username')
#         token = request.args.get('token')
#         salt = request.args.get('salt')

#         if not email or not token or not salt:
#             flash("Missing authentication parameters.", "danger")
#             return redirect("/")

#         decoded_email = urllib.parse.unquote(email)

#         if not verify_hmac_token(decoded_email, token, salt):
#             flash("Invalid or expired token.", "danger")
#             return redirect("/")

#         credentials = fetch_user_credentials(decoded_email)

#         if credentials:
#             username, _ = credentials
#             user = self.appbuilder.sm.find_user(username)

#             if user:
#                 login_user(user, remember=False)
#                 session.permanent = True
#                 session["user_agent"] = request.headers.get("User-Agent")
#                 session["user_ip"] = request.remote_addr
#                 session["login_time"] = datetime.utcnow().timestamp()

#                 # ✅ Log login with both client/server IPs
#                 log_login(username, get_client_ip(), get_ip_address())

#                 return redirect("/")
#             else:
#                 flash(f"User {username} not found in Superset.", "danger")
#         else:
#             flash(f"No credentials found for email {decoded_email}.", "danger")

#         return redirect("/")

#     @expose('/logout/')
#     def logout(self):
#         username = current_user.username
#         log_logout(username)
#         session.clear()
#         logout_user()
#         flash("You have been logged out.", "info")
#         response = redirect("/")
#         response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
#         response.headers["Pragma"] = "no-cache"
#         response.headers["Expires"] = "0"
#         return response



# class CustomSecurityManager(SupersetSecurityManager):
#     authdbview = CustomAuthDBView

#     def __init__(self, appbuilder):
#         super(CustomSecurityManager, self).__init__(appbuilder)

#         @appbuilder.app.before_request
#         def enforce_session_security():
#             if current_user.is_authenticated:
#                 # Enforce fingerprint
#                 session_ua = session.get("user_agent")
#                 session_ip = session.get("user_ip")
#                 current_ua = request.headers.get("User-Agent")
#                 current_ip = request.remote_addr

#                 if session_ua != current_ua or session_ip != current_ip:
#                     session.clear()
#                     logout_user()
#                     # flash("Session invalid or reused. You have been logged out.", "warning")
#                     return redirect("/")

#                 # Optional: Force expiration after 7 seconds
#                 login_time = session.get("login_time")
#                 if login_time:
#                     now = datetime.utcnow().timestamp()
#                     # if now - login_time > 3000:
#                     if now - login_time > 300:
#                         session.clear()
#                         logout_user()
#                         flash("Session expired due to time limit.", "warning")
#                         return redirect("/")
#         @appbuilder.app.before_request
#         def redirect_unauthenticated_api_browser_requests():
#             api_prefix = "/api/"
#             login_url = "/"  # Redirect to your login page

#             if request.path.startswith(api_prefix):
#                 if not current_user.is_authenticated:
#                     if "text/html" in request.headers.get("Accept", ""):
#                         return redirect(login_url)
#                     else:
#                         return self.appbuilder.sm.unauthn_handler()
                    
                    
#         # Apply global no-cache headers
#         @appbuilder.app.after_request
#         def apply_no_cache(response):
#             response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
#             response.headers["Pragma"] = "no-cache"
#             response.headers["Expires"] = "0"
#             return response






# import psycopg2
# import hashlib
# import hmac
# import time
# import urllib.parse
# from datetime import datetime, timedelta
# from flask import redirect, flash, request, session, jsonify
# from flask_appbuilder.security.views import AuthDBView, expose
# from superset.security import SupersetSecurityManager
# from flask_login import login_user, logout_user, current_user
# import socket
# import user_agents
# import pytz
# import httpagentparser

# SUPERSET_SECRET_KEY = "ViSLRY6QYWEf7srtlACiZ0j7yOYDeL1mXeGRx4NfDoM"

# DB_CONFIG = {
#     "dbname": "pragyan_bi",
#     "user": "postgres",
#     "password": "Cloud#$1110",
#     "host": "10.194.92.118",
#     "port": "5432",
# }

# def get_client_ip():
#     if 'X-Real-IP' in request.headers:
#         return request.headers.get('X-Real-IP')
#     elif 'X-Forwarded-For' in request.headers:
#         return request.headers.getlist('X-Forwarded-For')[0]
#     return request.remote_addr

# def get_ip_address():
#     try:
#         s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
#         s.connect(('8.8.8.8', 80))
#         ip = s.getsockname()[0]
#         s.close()
#         return ip
#     except Exception:
#         return "127.0.0.1"

# def get_browser_info():
#     ua_string = request.headers.get('User-Agent', '')
#     ua = user_agents.parse(ua_string)
#     browser = ua.browser.family or "Unknown"
#     os = ua.os.family or "Unknown"
#     if "Macintosh" in ua_string or "Mac OS X" in ua_string:
#         os = "macOS"
#     from user_agents import parse
#     ua = parse(ua_string)
#     device = (
#         "Desktop" if ua.is_pc else
#         "Mobile" if ua.is_mobile else
#         "Tablet" if ua.is_tablet else
#         "Bot" if ua.is_bot else
#         "Unknown"
#     )
#     return browser, os, device

# # def log_login(username, client_ip, server_ip):
# #     try:
# #         browser, os, device = get_browser_info()
# #         conn = psycopg2.connect(**DB_CONFIG)
# #         cur = conn.cursor()
# #         cur.execute("""
# #             INSERT INTO user_login_logs (username, client_ip, server_ip, login_time, browser, os, device)
# #             VALUES (%s, %s, %s, NOW(), %s, %s, %s);
# #         """, (username, client_ip, server_ip, browser, os, device))
# #         conn.commit()
# #         cur.close()
# #         conn.close()
# #     except Exception as e:
# #         print(f"Login logging error: {e}")

# def log_login(username, client_ip, server_ip):
#     try:
#         browser, os, device = get_browser_info()
#         conn = psycopg2.connect(**DB_CONFIG)
#         cur = conn.cursor()
        
#         ist_time = datetime.now(pytz.timezone("Asia/Kolkata")).strftime('%Y-%m-%d %H:%M:%S')

#         cur.execute("""
#             INSERT INTO user_login_logs (username, client_ip, server_ip, login_time, browser, os, device)
#             VALUES (%s, %s, %s, %s, %s, %s, %s);
#         """, (username, client_ip, server_ip, ist_time, browser, os, device))
        
#         conn.commit()
#         cur.close()
#         conn.close()
#     except Exception as e:
#         print(f"Login logging error: {e}")

# # def log_logout(username):
# #     try:
# #         conn = psycopg2.connect(**DB_CONFIG)
# #         cur = conn.cursor()
# #         cur.execute("""
# #             UPDATE user_login_logs
# #             SET logout_time = NOW()
# #             WHERE id = (
# #                 SELECT id FROM user_login_logs
# #                 WHERE username = %s AND logout_time IS NULL
# #                 ORDER BY login_time DESC
# #                 LIMIT 1
# #             );
# #         """, (username,))
# #         conn.commit()
# #         cur.close()
# #         conn.close()
# #     except Exception as e:
# #         print(f"Logout logging error: {e}")


# def log_logout(username):
#     try:
#         conn = psycopg2.connect(**DB_CONFIG)
#         cur = conn.cursor()
        
#         ist_time = datetime.now(pytz.timezone("Asia/Kolkata")).strftime('%Y-%m-%d %H:%M:%S')

#         cur.execute("""
#             UPDATE user_login_logs
#             SET logout_time = %s
#             WHERE id = (
#                 SELECT id FROM user_login_logs
#                 WHERE username = %s AND logout_time IS NULL
#                 ORDER BY login_time DESC
#                 LIMIT 1
#             );
#         """, (ist_time, username))
        
#         conn.commit()
#         cur.close()
#         conn.close()
#     except Exception as e:
#         print(f"Logout logging error: {e}")


# def fetch_user_credentials(email):
#     try:
#         conn = psycopg2.connect(**DB_CONFIG)
#         cursor = conn.cursor()
#         cursor.execute("SELECT username, password FROM ab_user WHERE email = %s;", (email,))
#         result = cursor.fetchone()
#         cursor.close()
#         conn.close()
#         return result if result else None
#     except Exception as e:
#         print(f"Error retrieving user credentials: {e}")
#         return None

# def verify_hmac_token(email, token, salt):
#     try:
#         current_time = int(time.time())
#         if abs(current_time - int(salt)) > 7:
#             return False
#         message = f"{email}:{salt}".encode()
#         secret_bytes = SUPERSET_SECRET_KEY.encode()
#         expected_signature = hmac.new(secret_bytes, message, hashlib.sha256).hexdigest()
#         return hmac.compare_digest(expected_signature, token)
#     except Exception as e:
#         print(f"Token verification error: {e}")
#         return False

# class CustomAuthDBView(AuthDBView):
#     login_template = 'appbuilder/general/security/login_db.html'

#     @expose('/login/', methods=['GET', 'POST'])
#     def login(self):
#         email = request.args.get('username')
#         token = request.args.get('token')
#         salt = request.args.get('salt')

#         if not email or not token or not salt:
#             return redirect("/")

#         decoded_email = urllib.parse.unquote(email)

#         if not verify_hmac_token(decoded_email, token, salt):
#             return redirect("/")

#         credentials = fetch_user_credentials(decoded_email)

#         if credentials:
#             username, _ = credentials
#             user = self.appbuilder.sm.find_user(username)

#             if user:
#                 login_user(user, remember=False)
#                 session.permanent = True
#                 session["user_agent"] = request.headers.get("User-Agent")
#                 session["user_ip"] = request.remote_addr
#                 session["login_time"] = datetime.utcnow().timestamp()
#                 log_login(username, get_client_ip(), get_ip_address())
#                 return redirect("/")
#             else:
#                 flash(f"User {username} not found.", "danger")
#         else:
#             flash(f"No credentials found for email {decoded_email}.", "danger")
#         return redirect("/")

#     @expose('/logout/')
#     def logout(self):
#         username = current_user.username if current_user.is_authenticated else session.get("username")
#         log_logout(username)
#         session.clear()
#         logout_user()
#         response = redirect("/")
#         response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
#         response.headers["Pragma"] = "no-cache"
#         response.headers["Expires"] = "0"
#         return response

# class CustomSecurityManager(SupersetSecurityManager):
#     authdbview = CustomAuthDBView

#     def __init__(self, appbuilder):
#         super(CustomSecurityManager, self).__init__(appbuilder)

#         @appbuilder.app.before_request
#         def enforce_session_security():
#             if current_user.is_authenticated:
#                 session_ua = session.get("user_agent")
#                 session_ip = session.get("user_ip")
#                 current_ua = request.headers.get("User-Agent")
#                 current_ip = request.remote_addr

#                 # Invalidate if fingerprint changes
#                 if session_ua != current_ua or session_ip != current_ip:
#                     session.clear()
#                     logout_user()
#                     return redirect("/")

#                 # Optional time-based expiry
#                 login_time = session.get("login_time")
#                 if login_time:
#                     now = datetime.utcnow().timestamp()
#                     if now - login_time > 14400:  # 4 hours
#                     # if now - login_time > 120:  # 2 Minutes
#                         session.clear()
#                         logout_user()
#                         if "application/json" in request.headers.get("Accept", ""):
#                             return jsonify({"error": "Session expired"}), 401
#                         return redirect("/?session_expired=1")

#         @appbuilder.app.before_request
#         def redirect_unauthenticated_api_browser_requests():
#             if request.path.startswith("/api/") and not current_user.is_authenticated:
#                 if "text/html" in request.headers.get("Accept", ""):
#                     return redirect("/")
#                 else:
#                     return jsonify({"error": "Unauthorized"}), 401

#         @appbuilder.app.after_request
#         def apply_no_cache(response):
#             response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
#             response.headers["Pragma"] = "no-cache"
#             response.headers["Expires"] = "0"
#             return response




############################################    FINAl  Code      ##################################################




import logging
import hashlib
import hmac
import time
import urllib.parse
import uuid
import socket
import pytz
from datetime import datetime
from flask import request, session, redirect, flash, jsonify
from flask_appbuilder.security.views import AuthDBView, expose
from flask_login import login_user, logout_user, current_user
from superset.security import SupersetSecurityManager
import psycopg2
import user_agents

# ---------------- CONFIG ----------------
SUPERSET_SECRET_KEY = "ViSLRY6QYWEf7srtlACiZ0j7yOYDeL1mXeGRx4NfDoM"
SESSION_TIMEOUT = 1800  # 30 minutes

# DB_CONFIG = {
#     "dbname": "pragyan_bi",
#     "user": "postgres",
#     "password": "Cloud#$1110",
#     "host": "10.194.92.118",
#     "port": "5432",
# }


DB_CONFIG = {
    "dbname": "pragyanBI_production",
    "user": "postgres",
    "password": "Cloud#$1110",
    "host": "10.194.92.118",
    "port": "5432",
}

logging.basicConfig(
    level=logging.WARNING,
    format='%(asctime)s [%(levelname)s] %(message)s',
    handlers=[logging.FileHandler("security.log"), logging.StreamHandler()]
)

# ---------------- UTILITY FUNCTIONS ----------------
def get_client_ip():
    return request.headers.get('X-Real-IP') or request.headers.get('X-Forwarded-For', request.remote_addr)

def get_browser_info():
    ua_string = request.headers.get('User-Agent', '')
    ua = user_agents.parse(ua_string)
    browser = ua.browser.family or "Unknown"
    os = ua.os.family or "Unknown"
    device = "Desktop" if ua.is_pc else "Mobile" if ua.is_mobile else "Tablet" if ua.is_tablet else "Bot" if ua.is_bot else "Unknown"
    return browser, os, device

def get_fingerprint():
    ua = request.headers.get("User-Agent", "")
    ip = request.remote_addr or ""
    accept_lang = request.headers.get("Accept-Language", "")
    return hashlib.sha256(f"{ua}|{ip}|{accept_lang}".encode()).hexdigest()

# ---------------- SECURITY FUNCTIONS ----------------
def verify_hmac_token(email, token, salt):
    try:
        current_time = int(time.time())
        if abs(current_time - int(salt)) > 7:  # Token expires after 7 seconds
            return False
        message = f"{email}:{salt}".encode()
        expected_signature = hmac.new(SUPERSET_SECRET_KEY.encode(), message, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected_signature, token)
    except Exception as e:
        logging.warning(f"Token verification error: {e}")
        return False

def fetch_user_credentials(email):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute("SELECT username FROM ab_user WHERE email = %s;", (email,))
        result = cursor.fetchone()
        cursor.close()
        conn.close()
        return result
    except Exception as e:
        logging.warning(f"Error retrieving user credentials: {e}")
        return None

# ---------------- LOGGING FUNCTIONS ----------------
def log_login(username):
    try:
        browser, os, device = get_browser_info()
        client_ip = get_client_ip()
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        ist_time = datetime.now(pytz.timezone("Asia/Kolkata")).strftime('%Y-%m-%d %H:%M:%S')
        cur.execute("""
            INSERT INTO user_login_logs (username, client_ip, login_time, browser, os, device)
            VALUES (%s, %s, %s, %s, %s, %s);
        """, (username, client_ip, ist_time, browser, os, device))
        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        logging.warning(f"Login logging error: {e}")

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
        logging.warning(f"Logout logging error: {e}")

# ---------------- CUSTOM AUTH VIEW ----------------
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
            username = credentials[0]
            user = self.appbuilder.sm.find_user(username)

            if user:
                # Remove previous session tokens for single-session enforcement
                try:
                    conn = psycopg2.connect(**DB_CONFIG)
                    cur = conn.cursor()
                    cur.execute("DELETE FROM user_session_tokens WHERE username = %s;", (username,))
                    conn.commit()
                    cur.close()
                    conn.close()
                except Exception as e:
                    logging.warning(f"Old session cleanup error: {e}")

                login_user(user, remember=False)

                # Create a strong session
                session_token = str(uuid.uuid4())
                fingerprint = get_fingerprint()
                nonce = str(uuid.uuid4())
                session_version = int(time.time())  # Version number for session

                session.permanent = True
                session["fingerprint"] = fingerprint
                session["session_token"] = session_token
                session["nonce"] = nonce
                session["session_version"] = session_version
                session["user_ip"] = request.remote_addr
                session["user_agent"] = request.headers.get("User-Agent")
                session["login_time"] = datetime.utcnow().timestamp()

                # Save session details in DB
                try:
                    conn = psycopg2.connect(**DB_CONFIG)
                    cur = conn.cursor()
                    cur.execute("""
                        INSERT INTO user_session_tokens (username, session_token, fingerprint, user_agent, client_ip, session_version, created_at)
                        VALUES (%s, %s, %s, %s, %s, %s, NOW());
                    """, (username, session_token, fingerprint, request.headers.get("User-Agent"), request.remote_addr, session_version))
                    conn.commit()
                    cur.close()
                    conn.close()
                except Exception as e:
                    logging.warning(f"Session token store error: {e}")

                log_login(username)
                return redirect("/")
            else:
                flash("User not found", "danger")
        return redirect("/")

    @expose('/logout/')
    def logout(self):
        username = current_user.username if current_user.is_authenticated else session.get("username")
        session_token = session.get("session_token")
        log_logout(username)

        # Remove session from DB
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            cur = conn.cursor()
            cur.execute("DELETE FROM user_session_tokens WHERE username = %s AND session_token = %s;", (username, session_token))
            conn.commit()
            cur.close()
            conn.close()
        except Exception as e:
            logging.warning(f"Session token delete failed: {e}")

        session.clear()
        logout_user()
        return redirect("/")

# ---------------- CUSTOM SECURITY MANAGER ----------------
class CustomSecurityManager(SupersetSecurityManager):
    authdbview = CustomAuthDBView

    def __init__(self, appbuilder):
        super().__init__(appbuilder)

        @appbuilder.app.before_request
        def enforce_session_security():
            if current_user.is_authenticated:
                # Validate fingerprint, IP, User-Agent
                if get_fingerprint() != session.get("fingerprint") or session.get("user_ip") != request.remote_addr or session.get("user_agent") != request.headers.get("User-Agent"):
                    session.clear()
                    logout_user()
                    return redirect("/")

                # Validate DB session token and version
                try:
                    conn = psycopg2.connect(**DB_CONFIG)
                    cur = conn.cursor()
                    cur.execute("SELECT fingerprint, session_version FROM user_session_tokens WHERE username = %s AND session_token = %s;", 
                                (current_user.username, session.get("session_token")))
                    result = cur.fetchone()
                    cur.close()
                    conn.close()
                    if not result or result[0] != session.get("fingerprint") or result[1] != session.get("session_version"):
                        session.clear()
                        logout_user()
                        return redirect("/")
                except Exception as e:
                    logging.warning(f"Token validation error: {e}")
                    session.clear()
                    logout_user()
                    return redirect("/")

                # Session timeout
                login_time = session.get("login_time")
                if login_time and (datetime.utcnow().timestamp() - login_time > SESSION_TIMEOUT):
                    session.clear()
                    logout_user()
                    return redirect("/?session_expired=1")

                # Refresh timestamp
                session["login_time"] = datetime.utcnow().timestamp()

                # Nonce validation for modifying requests
                if request.method in ["POST", "PUT", "DELETE"]:
                    client_nonce = request.headers.get("X-Session-Nonce")
                    if not client_nonce or client_nonce != session.get("nonce"):
                        return jsonify({"error": "Invalid or missing nonce"}), 403
                    session["nonce"] = str(uuid.uuid4())  # Rotate nonce

        @appbuilder.app.after_request
        def apply_no_cache(response):
            response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
            response.headers["Pragma"] = "no-cache"
            response.headers["Expires"] = "0"
            return response
































# CREATE TABLE user_session_tokens (
#     id SERIAL PRIMARY KEY,
#     username VARCHAR(150) NOT NULL,
#     session_token VARCHAR(255) NOT NULL,
#     fingerprint VARCHAR(255) NOT NULL,
#     user_agent TEXT,
#     client_ip VARCHAR(50),
#     session_version BIGINT NOT NULL,
#     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
# );

# CREATE TABLE user_login_logs (
#     id SERIAL PRIMARY KEY,
#     username VARCHAR(150) NOT NULL,
#     client_ip VARCHAR(50),
#     login_time TIMESTAMP,
#     logout_time TIMESTAMP,
#     browser VARCHAR(100),
#     os VARCHAR(100),
#     device VARCHAR(100)
# );
