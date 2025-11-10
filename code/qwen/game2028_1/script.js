const board = document.getElementById('board');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('game-over');
let grid = Array(4).fill().map(() => Array(4).fill(0));
let score = 0;

function createBoard() {
  board.innerHTML = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const tile = document.createElement('div');
      tile.classList.add('tile');
      tile.id = `tile-${r}-${c}`;
      board.appendChild(tile);
    }
  }
  updateBoard();
}

function updateBoard() {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const value = grid[r][c];
      const tile = document.getElementById(`tile-${r}-${c}`);
      tile.className = 'tile';
      if (value !== 0) {
        tile.classList.add(`tile-${value}`);
        tile.innerText = value;
      } else {
        tile.innerText = '';
      }
    }
  }
  scoreElement.textContent = score;
}

function addRandomTile() {
  const emptyCells = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) {
        emptyCells.push({ r, c });
      }
    }
  }
  if (emptyCells.length > 0) {
    const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }
}

function startGame() {
  grid = Array(4).fill().map(() => Array(4).fill(0));
  score = 0;
  gameOverElement.style.display = 'none';
  addRandomTile();
  addRandomTile();
  updateBoard();
}

function saveGame() {
  const gameState = {
    grid: grid,
    score: score
  };
  fetch('/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(gameState)
  }).then(() => alert('Game saved!'));
}

function loadGame() {
  fetch('/load')
    .then(res => res.json())
    .then(data => {
      if (data) {
        grid = data.grid;
        score = data.score;
        updateBoard();
      }
    })
    .catch(() => alert('No saved game found.'));
}

function moveLeft() {
  let moved = false;
  for (let r = 0; r < 4; r++) {
    const row = grid[r].filter(val => val !== 0);
    for (let i = 0; i < row.length - 1; i++) {
      if (row[i] === row[i + 1]) {
        row[i] *= 2;
        score += row[i];
        row[i + 1] = 0;
      }
    }
    const newRow = row.filter(val => val !== 0);
    while (newRow.length < 4) newRow.push(0);
    if (JSON.stringify(grid[r]) !== JSON.stringify(newRow)) {
      moved = true;
    }
    grid[r] = newRow;
  }
  return moved;
}

function rotateGrid() {
  const newGrid = Array(4).fill().map(() => Array(4).fill(0));
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      newGrid[c][3 - r] = grid[r][c];
    }
  }
  grid = newGrid;
}

function moveUp() {
  rotateGrid();
  rotateGrid();
  rotateGrid();
  const moved = moveLeft();
  rotateGrid();
  return moved;
}

function moveRight() {
  for (let r = 0; r < 4; r++) {
    grid[r].reverse();
  }
  const moved = moveLeft();
  for (let r = 0; r < 4; r++) {
    grid[r].reverse();
  }
  return moved;
}

function moveDown() {
  rotateGrid();
  const moved = moveLeft();
  rotateGrid();
  rotateGrid();
  rotateGrid();
  return moved;
}

function handleKeyPress(event) {
  if (gameOverElement.style.display === 'block') return;

  let moved = false;
  switch (event.key) {
    case 'ArrowUp':
      moved = moveUp();
      break;
    case 'ArrowDown':
      moved = moveDown();
      break;
    case 'ArrowLeft':
      moved = moveLeft();
      break;
    case 'ArrowRight':
      moved = moveRight();
      break;
    default:
      return;
  }

  if (moved) {
    addRandomTile();
    updateBoard();
    if (isGameOver()) {
      gameOverElement.style.display = 'block';
    }
  }
}

function isGameOver() {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return false;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return false;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return false;
    }
  }
  return true;
}

document.getElementById('new-game').addEventListener('click', startGame);
document.getElementById('save-game').addEventListener('click', saveGame);
document.getElementById('load-game').addEventListener('click', loadGame);
window.addEventListener('keydown', handleKeyPress);

createBoard();
startGame();