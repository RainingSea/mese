from flask import Flask, request, jsonify, send_from_directory
import json
import os

app = Flask(__name__)
DATA_FILE = 'game_state.json'

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def static_files(filename):
    return send_from_directory('.', filename)

@app.route('/save', methods=['POST'])
def save_game():
    data = request.get_json()
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f)
    return jsonify(success=True)

@app.route('/load')
def load_game():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            data = json.load(f)
        return jsonify(data)
    return jsonify(None)

if __name__ == '__main__':
    app.run(port=5000)