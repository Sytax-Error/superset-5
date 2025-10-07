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


# ------------------- LOCATION API -------------------

@app.route('/api/locations', methods=['POST'])
def upsert_locations():
    data = request.get_json()
    locations = data.get('locations', [])

    if not isinstance(locations, list):
        return jsonify({'error': 'Invalid input, locations must be a list'}), 400

    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO priority_table_columns (id, locations)
            VALUES (1, %s)
            ON CONFLICT (id)
            DO UPDATE SET locations = EXCLUDED.locations;
        """, (locations,))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Inserted or updated successfully', 'id': 1}), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {e}'}), 500

@app.route('/api/locations', methods=['GET'])
def get_all_locations():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute('SELECT id, locations FROM priority_table_columns')
        rows = cursor.fetchall()
        conn.close()
        result = [{'id': row[0], 'locations': row[1]} for row in rows]
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': f'Database error: {e}'}), 500

@app.route('/api/locations/<int:id_val>', methods=['GET'])
def get_locations_by_id(id_val):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute('SELECT locations FROM priority_table_columns WHERE id = %s', (id_val,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return jsonify({'id': id_val, 'locations': row[0]})
        return jsonify({'error': 'ID not found'}), 404
    except Exception as e:
        return jsonify({'error': f'Database error: {e}'}), 500

@app.route('/api/locations/<int:id_val>', methods=['PUT'])
def update_locations(id_val):
    data = request.get_json()
    locations = data.get('locations', [])
    if not isinstance(locations, list):
        return jsonify({'error': 'Invalid input'}), 400

    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute('UPDATE priority_table_columns SET locations = %s WHERE id = %s', (locations, id_val))
        conn.commit()
        conn.close()
        return jsonify({'message': f'Updated locations for ID {id_val}'})
    except Exception as e:
        return jsonify({'error': f'Database error: {e}'}), 500 

@app.route('/api/locations/<int:id_val>', methods=['DELETE'])
def delete_locations(id_val):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        cursor.execute('DELETE FROM priority_table_columns WHERE id = %s', (id_val,))
        conn.commit()
        conn.close()
        return jsonify({'message': f'Deleted locations for ID {id_val}'})
    except Exception as e:
        return jsonify({'error': f'Database error: {e}'}), 500


########################### Goverment Autherized function #####################################################

STATIC_HASHED_PASSWORD = "scrypt:32768:8:1$eEgSw3jUau15rLvr$b80760a534e5398b3c406c018312af8cba5787ff4deecedea9eadd5cf7050059e8546decf036b765da68bf958bb20e6ce035b2231558a59ef8d821ce6c1e8971"

# Allowed email domains
ALLOWED_DOMAINS = {
    "nic.in", "nicsi.com", "gov.in", "govcontractor.in",
    "mdoner.gov.in", "nha.gov.in", "indianoil.in",
    "digitalindiagov.in", "recl.in"
}


# Function: Get email domain
def get_email_domain(email):
    return email.split('@')[-1].strip().lower()

# Function: Database connection
def get_db_connection():
    return psycopg2.connect(**DB_CONFIG)

# Function: Get next user ID
def get_next_user_id():
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM public.ab_user;")
            return cur.fetchone()[0]

# API Endpoint: Add user
@app.route("/api/add_user", methods=["POST"])
def add_user():
    data = request.get_json()

    first_name = data.get("first_name")
    last_name = data.get("last_name")
    username = data.get("username")
    email = data.get("email")

    fixed_role_id = 10

    # Basic validation
    if not all([first_name, last_name, username, email]):
        return jsonify({"success": False, "error": "Missing required fields"}), 400

    # Domain validation
    domain = get_email_domain(email)
    if domain not in ALLOWED_DOMAINS:
        return jsonify({
            "success": False,
            "error": f"Registration only allowed for authorized email domains: {', '.join(ALLOWED_DOMAINS)}"
        }), 403

    user_id = get_next_user_id()

    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                # Insert into ab_user
                cur.execute(
                    """
                    INSERT INTO public.ab_user(
                        id, first_name, last_name, username, password, active, email,
                        last_login, login_count, fail_login_count, created_on,
                        changed_on, created_by_fk, changed_by_fk)
                    VALUES (%s, %s, %s, %s, %s, TRUE, %s, NULL, 0, 0, NOW(), NOW(), NULL, NULL)
                    RETURNING id;
                    """,
                    (user_id, first_name, last_name, username, STATIC_HASHED_PASSWORD, email),
                )
                new_user_id = cur.fetchone()[0]

                # Insert into ab_user_role
                cur.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM public.ab_user_role;")
                next_role_id = cur.fetchone()[0]

                cur.execute(
                    """
                    INSERT INTO public.ab_user_role(id, user_id, role_id)
                    VALUES (%s, %s, %s);
                    """,
                    (next_role_id, new_user_id, fixed_role_id),
                )

                conn.commit()

                return jsonify({
                    "success": True,
                    "message": "User registered successfully",
                    "user_id": new_user_id,
                    "role_id": fixed_role_id
                })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500



@app.route("/api/users", methods=["GET"])
def list_users():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT 
                        id, first_name, last_name, username, email, active, created_on
                    FROM 
                        public.ab_user
                    ORDER BY id ASC;
                """)
                users = cur.fetchall()

                user_list = []
                for user in users:
                    user_list.append({
                        "id": user[0],
                        "first_name": user[1],
                        "last_name": user[2],
                        "username": user[3],
                        "email": user[4],
                        "active": user[5],
                        "created_on": user[6].isoformat() if user[6] else None
                    })

                return jsonify({"success": True, "users": user_list})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8081, debug=True)
