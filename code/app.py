from flask import Flask, jsonify, request
import json

app = Flask(__name__)

# Load existing posts from posts.json
def load_posts():
    with open('data/posts.json') as f:
        return json.load(f)

# Save posts to posts.json
def save_posts(posts):
    with open('data/posts.json', 'w') as f:
        json.dump(posts, f)

@app.route('/api/posts', methods=['GET', 'POST', 'DELETE'])
def manage_posts():
    if request.method == 'GET':
        posts = load_posts()
        return jsonify(posts)
    
    if request.method == 'POST':
        new_post = request.json
        posts = load_posts()
        posts.append(new_post)
        save_posts(posts)
        return jsonify(new_post), 201

    if request.method == 'DELETE':
        post_id = request.args.get('id')
        posts = load_posts()
        posts = [post for post in posts if post['id'] != post_id]
        save_posts(posts)
        return jsonify({'message': 'Post deleted'}), 204

@app.route('/api/users', methods=['POST'])
def handle_user():
    users = load_users()
    user_data = request.json

    # Simulate user registration and login
    # Implementation for simplification purposes
    if user_data['action'] == 'register':
        users.append(user_data)
        save_users(users)
        return jsonify({'message': 'User registered'}), 201
    elif user_data['action'] == 'login':
        # Placeholder for login verification logic
        return jsonify({'message': 'User logged in'}), 200

def load_users():
    with open('data/users.json') as f:
        return json.load(f)

def save_users(users):
    with open('data/users.json', 'w') as f:
        json.dump(users, f)

if __name__ == '__main__':
    app.run(debug=True)