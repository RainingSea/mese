from flask import Flask, request, jsonify
import os
import json

app = Flask(__name__)

SAVE_FILE = 'saved_game.json'

@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/save', methods=['POST'])
def save_game():
    try:
        game_state = request.get_json()
        with open(SAVE_FILE, 'w') as f:
            json.dump(game_state, f)
        return 'Game saved successfully!'
    except Exception as e:
        return f'Error saving game: {str(e)}', 500

@app.route('/load')
def load_game():
    try:
        if os.path.exists(SAVE_FILE):
            with open(SAVE_FILE, 'r') as f:
                return jsonify(json.load(f))
        return jsonify({})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)