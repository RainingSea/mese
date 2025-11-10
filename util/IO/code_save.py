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

def message_to_file(parent_dir,code_text):
        code_base_dir = parent_dir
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
    sample_code_text = """*** index.html
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Snake Game</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div id="gameArea">
        <canvas id="gameCanvas"></canvas>
        <div id="scoreBoard">Score: <span id="score">0</span></div>
        <div id="pauseMenu" class="hidden">
            <h2>Game Paused</h2>
            <p>Your Score: <span id="finalScore">0</span></p>
            <button id="resumeButton">Resume</button>
            <button id="restartButton">Restart</button>
        </div>
    </div>
    <script src="script.js"></script>
</body>
</html>
```

*** style.css
```css
body {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    margin: 0;
    background-color: #f0f0f0;
}

#gameArea {
    position: relative;
}

#gameCanvas {
    border: 1px solid #000;
    background-color: #fff;
}

#scoreBoard {
    position: absolute;
    top: 10px;
    left: 10px;
    font-size: 20px;
}

#pauseMenu {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: rgba(255, 255, 255, 0.9);
    padding: 20px;
    border: 2px solid #000;
    text-align: center;
}

.hidden {
    display: none;
}
```

*** script.js
```javascript
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 400;
canvas.height = 400;

let snake = [{x: 10, y: 10}];
let food = {};
let score = 0;
let direction = {x: 0, y: 0};
let gameInterval;
let isPaused = false;

function startGame() {
    document.getElementById('pauseMenu').classList.add('hidden');
    score = 0;
    snake = [{x: 10, y: 10}];
    direction = {x: 0, y: 0};
    placeFood();
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, 100);
}

function gameLoop() {
    if (isPaused) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateSnake();
    checkCollision();
    drawFood();
    drawSnake();
    document.getElementById('score').textContent = score;
}

function updateSnake() {
    const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
        score++;
        placeFood();
    } else {
        snake.pop();
    }
}

function placeFood() {
    food.x = Math.floor(Math.random() * (canvas.width / 10)) * 10;
    food.y = Math.floor(Math.random() * (canvas.height / 10)) * 10;
}

function drawFood() {
    ctx.fillStyle = 'red';
    ctx.fillRect(food.x, food.y, 10, 10);
}

function drawSnake() {
    ctx.fillStyle = 'green';
    snake.forEach(segment => {
        ctx.fillRect(segment.x, segment.y, 10, 10);
    });
}

function checkCollision() {
    const head = snake[0];
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
        endGame();
    }
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            endGame();
        }
    }
}

function endGame() {
    clearInterval(gameInterval);
    document.getElementById('finalScore').textContent = score;
    document.getElementById('pauseMenu').classList.remove('hidden');
}

document.addEventListener('keydown', event => {
    if (event.key === "ArrowUp" && direction.y === 0) direction = {x: 0, y: -10};
    if (event.key === "ArrowDown" && direction.y === 0) direction = {x: 0, y: 10};
    if (event.key === "ArrowLeft" && direction.x === 0) direction = {x: -10, y: 0};
    if (event.key === "ArrowRight" && direction.x === 0) direction = {x: 10, y: 0};

    if (event.key === "Escape") {
        isPaused = !isPaused;
        document.getElementById('pauseMenu').classList.toggle('hidden', !isPaused);
        if (!isPaused) {
            gameLoop();
        }
    }
});

document.getElementById('resumeButton').addEventListener('click', () => {
    isPaused = false;
    document.getElementById('pauseMenu').classList.add('hidden');
    gameLoop();
});

document.getElementById('restartButton').addEventListener('click', startGame);

startGame();
```

*** server.py
```python
from flask import Flask, send_from_directory
import os

app = Flask(__name__)

@app.route('/')
def serve_home():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory('.', path)

if __name__ == '__main__':
    app.run(debug=True)
```

*** requirements.txt
```
Flask==2.0.2
```"""
    message_to_file(r"E:\Project\自用\test\mese\code\gpt4o\snake_1",sample_code_text)
    print(sample_code_text)