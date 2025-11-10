import os,re

def save_file_overwrite(file_name: str, content: str):
    with open(file_name, "w", encoding="utf-8") as file:
        file.write(content)

def match(code_text):
        """
        accept a string that has been split by ***_ (where _ represents a space).
        main.py
        ```python
        code...
        ```
        following this format, extract the name and strings separately.
        """
        pattern = r"(.*?)```"
        match = re.search(pattern, code_text, re.DOTALL)

        if match:
            before_code_block = match.group(1).strip()
        else:
            return "", ""

        # extract code
        code_pattern = r"```(?:\w+)?(.*?)(?:```|$)"
        code_match = re.search(code_pattern, code_text, re.DOTALL)

        if code_match:
            code_block = code_match.group(1).strip()
            return before_code_block, code_block
        else:
            return "", ""

def message_to_file(code_text):
        code_base_dir = "/home/mese/code"
        # split based on "*** " 
        code_text_split = code_text.split("*** ")

        for i in range(1, len(code_text_split)):
            name, code = match(code_text_split[i])
            if name:
                # if name contains a directory, create it
                file_relative_directory = os.path.dirname(name)
                code_dir = os.path.join(code_base_dir, file_relative_directory)
                if not os.path.exists(code_dir):
                    os.makedirs(code_dir)
                
                print(" writting CODE: " + str(name))
                save_file_overwrite(os.path.join(code_base_dir, str(name)), str(code))

        # add_newline_to_txt_files(code_base_dir)


if __name__ == "__main__":
    sample_code_text = """*** app.py\n```python\nfrom flask import Flask, jsonify, request\nimport json\n\napp = Flask(__name__)\n\n# Load existing posts from posts.json\ndef load_posts():\n    with open(\'data/posts.json\') as f:\n        return json.load(f)\n\n# Save posts to posts.json\ndef save_posts(posts):\n    with open(\'data/posts.json\', \'w\') as f:\n        json.dump(posts, f)\n\n@app.route(\'/api/posts\', methods=[\'GET\', \'POST\', \'DELETE\'])\ndef manage_posts():\n    if request.method == \'GET\':\n        posts = load_posts()\n        return jsonify(posts)\n    \n    if request.method == \'POST\':\n        new_post = request.json\n        posts = load_posts()\n        posts.append(new_post)\n        save_posts(posts)\n        return jsonify(new_post), 201\n\n    if request.method == \'DELETE\':\n        post_id = request.args.get(\'id\')\n        posts = load_posts()\n        posts = [post for post in posts if post[\'id\'] != post_id]\n        save_posts(posts)\n        return jsonify({\'message\': \'Post deleted\'}), 204\n\n@app.route(\'/api/users\', methods=[\'POST\'])\ndef handle_user():\n    users = load_users()\n    user_data = request.json\n\n    # Simulate user registration and login\n    # Implementation for simplification purposes\n    if user_data[\'action\'] == \'register\':\n        users.append(user_data)\n        save_users(users)\n        return jsonify({\'message\': \'User registered\'}), 201\n    elif user_data[\'action\'] == \'login\':\n        # Placeholder for login verification logic\n        return jsonify({\'message\': \'User logged in\'}), 200\n\ndef load_users():\n    with open(\'data/users.json\') as f:\n        return json.load(f)\n\ndef save_users(users):\n    with open(\'data/users.json\', \'w\') as f:\n        json.dump(users, f)\n\nif __name__ == \'__main__\':\n    app.run(debug=True)\n```\n\n*** data/posts.json\n```json\n[]\n```\n\n*** data/users.json\n```json\n[]\n```\n\n*** static/styles.css\n```css\nbody {\n    font-family: Arial, sans-serif;\n    margin: 0;\n    padding: 0;\n}\n\n.navbar {\n    background-color: #333;\n    color: white;\n    padding: 1em;\n}\n\nfooter {\n    text-align: center;\n    padding: 1em;\n    background-color: #eee;\n}\n\n.main-content {\n    margin: 1em;\n}\n```\n\n*** static/script.js\n```javascript\ndocument.addEventListener(\'DOMContentLoaded\', () => {\n    const form = document.getElementById(\'postForm\');\n    form.addEventListener(\'submit\', (e) => {\n        e.preventDefault();\n        const postData = {\n            title: form.title.value,\n            content: form.content.value,\n            id: Date.now()\n        };\n        fetch(\'/api/posts\', {\n            method: \'POST\',\n            headers: {\n                \'Content-Type\': \'application/json\',\n            },\n            body: JSON.stringify(postData),\n        })\n        .then(response => response.json())\n        .then(data => console.log(\'Post created:\', data));\n    });\n});\n```\n\n*** templates/index.html\n```html\n<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <link rel="stylesheet" href="../static/styles.css">\n    <title>Personal Blog</title>\n</head>\n<body>\n    <div class="navbar">My Personal Blog</div>\n    <div class="main-content">\n        <h1>Welcome to my blog!</h1>\n        <div id="posts"></div>\n    </div>\n    <footer>© 2023 My Blog</footer>\n    <script src="../static/script.js"></script>\n</body>\n</html>\n```"""
    message_to_file(sample_code_text)