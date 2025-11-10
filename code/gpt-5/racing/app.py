from flask import Flask, send_from_directory, request, jsonify
import os
import json

app = Flask(__name__, static_folder='static')

DATA_DIR = 'data'
DATA_FILE = os.path.join(DATA_DIR, 'scores.json')


def ensure_data_file():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump([], f)


ensure_data_file()


@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/<path:path>')
def static_files(path):
    return send_from_directory(app.static_folder, path)


@app.route('/scores', methods=['GET', 'POST'])
def scores():
    ensure_data_file()
    if request.method == 'GET':
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            scores = json.load(f)
        scores_sorted = sorted(scores, key=lambda s: s.get('distance', 0.0), reverse=True)[:20]
        return jsonify(scores_sorted)
    else:
        payload = request.get_json(silent=True)
        if not payload or 'distance' not in payload:
            return jsonify({'error': 'invalid payload'}), 400
        name = payload.get('name') or 'Player'
        try:
            distance = float(payload.get('distance', 0.0))
        except (ValueError, TypeError):
            distance = 0.0
        entry = {'name': name, 'distance': distance}
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            scores = json.load(f)
        scores.append(entry)
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump(scores, f, ensure_ascii=False, indent=2)
        return jsonify({'ok': True, 'saved': entry})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)