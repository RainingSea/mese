from flask import Flask, jsonify, request
import json

app = Flask(__name__)

@app.route('/obstacles', methods=['GET'])
def get_obstacles():
    with open('obstacles.json') as f:
        obstacles = json.load(f)
    return jsonify(obstacles)

@app.run(debug=True)