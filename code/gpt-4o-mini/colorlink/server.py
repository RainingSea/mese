from flask import Flask, jsonify, request
import json

app = Flask(__name__)

@app.route('/high-scores', methods=['GET'])
def get_high_scores():
    with open('high_scores.json') as f:
        data = json.load(f)
    return jsonify(data)

@app.route('/high-scores', methods=['POST'])
def add_high_score():
    new_score = request.json.get('score')
    with open('high_scores.json', 'r+') as f:
        data = json.load(f)
        data['highScores'].append(new_score)
        f.seek(0)
        json.dump(data, f)
        f.truncate()
    return jsonify(data), 201

if __name__ == '__main__':
    app.run(debug=True)