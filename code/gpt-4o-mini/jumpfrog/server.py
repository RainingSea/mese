from flask import Flask, jsonify, request

app = Flask(__name__)

@app.route('/score', methods=['POST'])
def save_score():
    data = request.json
    print(f'Score received: {data["score"]}')
    return jsonify({"message": "Score saved successfully!"}), 200

if __name__ == '__main__':
    app.run(debug=True)