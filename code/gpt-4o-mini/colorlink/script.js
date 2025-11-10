const colors = ['red', 'green', 'blue', 'yellow', 'orange', 'purple'];
const gridSize = 6;
let grid = [];
let score = 0;

document.getElementById('start-game').addEventListener('click', startGame);
document.getElementById('high-scores').addEventListener('click', viewHighScores);

function startGame() {
    score = 0;
    document.getElementById('score').innerText = score;
    grid = generateGrid();
    renderGrid();
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('game-container').classList.remove('hidden');
}

function generateGrid() {
    let newGrid = [];
    for (let i = 0; i < gridSize; i++) {
        newGrid[i] = [];
        for (let j = 0; j < gridSize; j++) {
            newGrid[i][j] = colors[Math.floor(Math.random() * colors.length)];
        }
    }
    return newGrid;
}

function renderGrid() {
    const gridContainer = document.getElementById('grid');
    gridContainer.innerHTML = '';
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.style.backgroundColor = grid[i][j];
            cell.setAttribute('data-x', i);
            cell.setAttribute('data-y', j);
            cell.addEventListener('click', () => cellClick(i, j));
            gridContainer.appendChild(cell);
        }
    }
}

function cellClick(x, y) {
    // Placeholder function for connecting blocks logic
    console.log(`Cell clicked at ${x}, ${y}`);
}

function viewHighScores() {
    // Placeholder for viewing high scores functionality
    alert('Viewing high scores is not implemented yet.');
}