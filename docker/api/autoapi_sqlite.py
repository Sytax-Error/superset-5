import sqlite3
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, supports_credentials=True)
app.secret_key = "your_secret_key"


# SQLite Configuration
SQLITE_DB_NAME = 'database_array.db'

# ------------------- SQLITE INIT -------------------
# for storing the selected value on drill by detail table.
def init_sqlite_db():
    try:
        print("[INFO] Initializing SQLite DB...")
        conn = sqlite3.connect(SQLITE_DB_NAME)
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS location_data (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                locations TEXT
            )
        ''')
        conn.commit()
        conn.close()
        print("[SUCCESS] SQLite DB initialized.")
    except Exception as e:
        print(f"[ERROR] Failed to init SQLite DB: {e}")

# ------------------- LOCATION API -------------------

@app.route('/api/locations', methods=['POST'])
def upsert_single_location():
    data = request.get_json()
    locations = data.get('locations', [])

    if not isinstance(locations, list):
        return jsonify({'error': 'Invalid input'}), 400

    locations_str = ','.join(locations)

    conn = sqlite3.connect(SQLITE_DB_NAME)
    cursor = conn.cursor()

    cursor.execute('SELECT id FROM location_data LIMIT 1')
    existing = cursor.fetchone()

    if existing:
        cursor.execute('UPDATE location_data SET locations = ? WHERE id = ?', (locations_str, existing[0]))
        new_id = existing[0]
    else:
        cursor.execute('INSERT INTO location_data (locations) VALUES (?)', (locations_str,))
        new_id = cursor.lastrowid

    conn.commit()
    conn.close()
    return jsonify({'message': 'Inserted or updated successfully', 'id': new_id}), 200

@app.route('/api/locations', methods=['GET'])
def get_all_locations():
    conn = sqlite3.connect(SQLITE_DB_NAME)
    cursor = conn.cursor()
    cursor.execute('SELECT id, locations FROM location_data')
    rows = cursor.fetchall()
    conn.close()
    result = [{'id': row[0], 'locations': row[1].split(',') if row[1] else []} for row in rows]
    return jsonify(result), 200

@app.route('/api/locations/<int:id_val>', methods=['GET'])
def get_locations_by_id(id_val):
    conn = sqlite3.connect(SQLITE_DB_NAME)
    cursor = conn.cursor()
    cursor.execute('SELECT locations FROM location_data WHERE id = ?', (id_val,))
    row = cursor.fetchone()
    conn.close()

    if row:
        return jsonify({'id': id_val, 'locations': row[0].split(',') if row[0] else []})
    return jsonify({'error': 'ID not found'}), 404

@app.route('/api/locations/<int:id_val>', methods=['PUT'])
def update_locations(id_val):
    data = request.get_json()
    locations = data.get('locations', [])

    if not isinstance(locations, list):
        return jsonify({'error': 'Invalid input'}), 400

    locations_str = ','.join(locations)
    conn = sqlite3.connect(SQLITE_DB_NAME)
    cursor = conn.cursor()
    cursor.execute('UPDATE location_data SET locations = ? WHERE id = ?', (locations_str, id_val))
    conn.commit()
    conn.close()
    return jsonify({'message': f'Updated locations for ID {id_val}'})

@app.route('/api/locations/<int:id_val>', methods=['DELETE'])
def delete_locations(id_val):
    conn = sqlite3.connect(SQLITE_DB_NAME)
    cursor = conn.cursor()
    cursor.execute('DELETE FROM location_data WHERE id = ?', (id_val,))
    conn.commit()
    conn.close()
    return jsonify({'message': f'Deleted locations for ID {id_val}'})


# ------------------- APP START -------------------

if __name__ == "__main__":
    init_sqlite_db()
    app.run(host="0.0.0.0", port=5001, debug=True)
