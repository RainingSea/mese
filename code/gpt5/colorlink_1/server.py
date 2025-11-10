from flask import Flask, request, jsonify, session, send_from_directory
import os
import json
import time
from pathlib import Path
from functools import wraps

app = Flask(__name__, static_url_path='/static', static_folder='static')
app.secret_key = 'color-link-puzzle-dev-secret'

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / 'data'
USERS_FILE = DATA_DIR / 'users.json'
SCORES_FILE = DATA_DIR / 'highscores.json'


def ensure_data_files():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not USERS_FILE.exists():
        USERS_FILE.write_text(json.dumps({"users": []}, indent=2), encoding='utf-8')
    if not SCORES_FILE.exists():
        SCORES_FILE.write_text(json.dumps({"scores": []}, indent=2), encoding='utf-8')


def read_json(path: Path):
    try:
        with path.open('r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return {}


def write_json(path: Path, data):
    tmp_path = path.with_suffix('.tmp')
    with tmp_path.open('w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)
    tmp_path.replace(path)


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if 'username' not in session:
            return jsonify({"ok": False, "error": "Not authenticated"}), 401
        return fn(*args, **kwargs)
    return wrapper


@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/api/register', methods=['POST'])
def register():
    ensure_data_files()
    data = request.get_json(silent=True) or {}
    username = (data.get('username') or '').strip()
    password = (data.get('password') or '').strip()

    if not username or not password:
        return jsonify({"ok": False, "error": "Username and password are required"}), 400
    if len(username) < 3 or len(password) < 3:
        return jsonify({"ok": False, "error": "Username and password must be at least 3 characters"}), 400

    db = read_json(USERS_FILE)
    users = db.get('users', [])

    if any(u['username'].lower() == username.lower() for u in users):
        return jsonify({"ok": False, "error": "Username already exists"}), 400

    users.append({
        "username": username,
        "password": password,  # per requirement, do not encrypt password
        "created_at": int(time.time())
    })
    db['users'] = users
    write_json(USERS_FILE, db)

    session['username'] = username
    return jsonify({"ok": True, "username": username})


@app.route('/api/login', methods=['POST'])
def login():
    ensure_data_files()
    data = request.get_json(silent=True) or {}
    username = (data.get('username') or '').strip()
    password = (data.get('password') or '').strip()

    if not username or not password:
        return jsonify({"ok": False, "error": "Username and password are required"}), 400

    db = read_json(USERS_FILE)
    users = db.get('users', [])
    user = next((u for u in users if u['username'].lower() == username.lower()), None)

    if not user or user['password'] != password:
        return jsonify({"ok": False, "error": "Invalid credentials"}), 401

    session['username'] = user['username']
    return jsonify({"ok": True, "username": user['username']})


@app.route('/api/logout', methods=['POST'])
def logout():
    session.pop('username', None)
    return jsonify({"ok": True})


@app.route('/api/me', methods=['GET'])
def me():
    username = session.get('username')
    if not username:
        return jsonify({"ok": True, "authenticated": False})
    return jsonify({"ok": True, "authenticated": True, "username": username})


@app.route('/api/highscores', methods=['GET'])
def highscores():
    ensure_data_files()
    db = read_json(SCORES_FILE)
    scores = db.get('scores', [])
    # Sort by score desc, then by time asc
    scores_sorted = sorted(scores, key=lambda s: (-s.get('score', 0), s.get('time', 0)))
    limit = int(request.args.get('limit', 50))
    return jsonify({"ok": True, "scores": scores_sorted[:limit]})


@app.route('/api/submit_score', methods=['POST'])
@login_required
def submit_score():
    ensure_data_files()
    data = request.get_json(silent=True) or {}
    score = int(data.get('score') or 0)
    level = int(data.get('level') or 1)

    if score <= 0:
        return jsonify({"ok": False, "error": "Score must be positive"}), 400

    username = session['username']

    db = read_json(SCORES_FILE)
    scores = db.get('scores', [])
    scores.append({
        "username": username,
        "score": score,
        "level": level,
        "time": int(time.time())
    })
    # Keep only top 200 to limit file growth
    scores = sorted(scores, key=lambda s: (-s.get('score', 0), s.get('time', 0)))[:200]
    db['scores'] = scores
    write_json(SCORES_FILE, db)

    return jsonify({"ok": True})


@app.route('/static/<path:path>')
def send_static(path):
    return send_from_directory(app.static_folder, path)


if __name__ == '__main__':
    ensure_data_files()
    port = int(os.environ.get('PORT', '5000'))
    app.run(host='0.0.0.0', port=port, debug=True)