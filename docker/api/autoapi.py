import base64
import psycopg2
import random
import string
import uuid
from datetime import datetime, timedelta
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import check_password_hash
from collections import defaultdict

app = Flask(__name__)
CORS(app, supports_credentials=True)
app.secret_key = "your_secret_key"

SUPERSET_URL = "http://10.25.53.164"

DB_CONFIG = {
    "dbname": "pragyan_bi",
    "user": "postgres",
    "password": "Cloud#$1110",
    "host": "10.194.92.118",
    "port": "5432",
}

# In-memory CAPTCHA store
captcha_store = {}

# Login attempts tracker
login_attempts = defaultdict(lambda: {"count": 0, "last_attempt": None, "blocked_until": None})

# ------------------- CAPTCHA -------------------
def generate_captcha():
    captcha_text = ''.join(random.choices(string.ascii_letters + string.digits, k=6))
    captcha_id = str(uuid.uuid4())
    captcha_store[captcha_id] = captcha_text
    return captcha_id, captcha_text

@app.route("/captcha", methods=["GET"])
def get_captcha():
    captcha_id, captcha_text = generate_captcha()
    return jsonify({"captcha_id": captcha_id, "captcha_text": captcha_text})

@app.route("/refresh_captcha", methods=["GET"])
def refresh_captcha():
    old_captcha_id = request.args.get("old_captcha_id")
    if old_captcha_id and old_captcha_id in captcha_store:
        del captcha_store[old_captcha_id]
    captcha_id, captcha_text = generate_captcha()
    return jsonify({"captcha_id": captcha_id, "captcha_text": captcha_text})

# ------------------- DB Helper -------------------
def get_user_data(identifier):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, password, email FROM ab_user WHERE username = %s OR email = %s;",
            (identifier, identifier),
        )
        result = cursor.fetchone()
        cursor.close()
        conn.close()
        return result  # id, password, email
    except Exception as e:
        print(f"DB error: {e}")
        return None

def is_demo_user_expired(username):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        query = """
        SELECT u.created_on
        FROM ab_user u
        JOIN ab_user_role ur ON u.id = ur.user_id
        JOIN ab_role r ON ur.role_id = r.id
        WHERE (u.username=%s OR u.email=%s) AND r.name='Demo'
        """
        cursor.execute(query, (username, username))
        result = cursor.fetchone()
        conn.close()
        if result:
            created_on = result[0]
            return datetime.utcnow() > (created_on + timedelta(days=15))
        return False
    except Exception as e:
        print(f"Demo check error: {e}")
        return False

# ------------------- LOGIN -------------------
@app.route("/login", methods=["POST"])
def login():
    data = request.json
    encoded_username = data.get("encoded_username")
    encoded_password = data.get("encoded_password")
    captcha_id = data.get("captcha_id")
    captcha_text = data.get("captcha_text")

    # Decode Base64
    try:
        username = base64.b64decode(encoded_username).decode("utf-8")
        provided_password = base64.b64decode(encoded_password).decode("utf-8")
    except Exception:
        return jsonify({"error": "Invalid credentials format", "status": 400}), 400

    # Brute-force prevention
    now = datetime.utcnow()
    user_attempt = login_attempts.get(username, {"count": 0, "last_attempt": None, "blocked_until": None})
    if user_attempt["blocked_until"] and now < user_attempt["blocked_until"]:
        remaining = (user_attempt["blocked_until"] - now).seconds
        return jsonify({"error": f"Too many failed attempts. Try again in {remaining} seconds.", "status": 701}), 701

    # Validate user
    user_data = get_user_data(username)
    if not user_data:
        user_attempt["count"] += 1
        user_attempt["last_attempt"] = now
        if user_attempt["count"] >= 3:
            user_attempt["blocked_until"] = now + timedelta(minutes=5)
        login_attempts[username] = user_attempt
        return jsonify({"error": "Incorrect Username/Email or Password", "status": 403}), 403

    user_id, stored_hashed_password, email = user_data

    if not check_password_hash(stored_hashed_password, provided_password):
        user_attempt["count"] += 1
        user_attempt["last_attempt"] = now
        if user_attempt["count"] >= 3:
            user_attempt["blocked_until"] = now + timedelta(minutes=5)
        login_attempts[username] = user_attempt
        return jsonify({"error": "Incorrect Username/Email or Password", "status": 403}), 403

    # CAPTCHA check
    stored_captcha = captcha_store.get(captcha_id)
    if not stored_captcha or stored_captcha != captcha_text:
        return jsonify({"error": "Invalid CAPTCHA", "status": 400}), 400
    del captcha_store[captcha_id]

    # Reset attempts
    login_attempts[username] = {"count": 0, "last_attempt": None, "blocked_until": None}

    # Demo check
    if is_demo_user_expired(username):
        return jsonify({"error": "🔒 Demo account has expired after 15 Days", "status": 403}), 403

    # Generate single-use token for Superset login
    new_token = str(uuid.uuid4())

    login_url = f"{SUPERSET_URL}/login/?username={username}&token={new_token}"
    return jsonify({"status": 200, "username": username, "email": email, "login_url": login_url})

# ------------------- LOGOUT -------------------
@app.route("/logout", methods=["POST"])
def logout():
    data = request.json
    username = data.get("username")
    if not username:
        return {"status": 400, "error": "Missing username"}
    return {"status": 200, "message": "Logged out successfully"}

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8081, debug=True)
