document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const scoreDisplay = document.getElementById('score');
    const saveBtn = document.getElementById('save-btn');
    const loadBtn = document.getElementById('load-btn');
    const newGameBtn = document.getElementById('new-game-btn');
    const restartBtn = document.getElementById('restart-btn');
    const gameOverDisplay = document.getElementById('game-over');

    let grid = [];
    let score = 0;
    let gameOver = false;

    // Initialize the game
    function initGame() {
        grid = Array(4).fill().map(() => Array(4).fill(0));
        score = 0;
        gameOver = false;
        scoreDisplay.textContent = score;
        gameOverDisplay.classList.add('hidden');
        updateBoard();
        addRandomTile();
        addRandomTile();
    }

    // Update the board display
    function updateBoard() {
        board.innerHTML = '';
        const gridContainer = document.createElement('div');
        gridContainer.className = 'grid';

        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                if (grid[i][j] !== 0) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${grid[i][j]}`;
                    tile.textContent = grid[i][j];
                    cell.appendChild(tile);
                }
                gridContainer.appendChild(cell);
            }
        }

        board.appendChild(gridContainer);
    }

    // Add a random tile (2 or 4) to an empty cell
    function addRandomTile() {
        const emptyCells = [];
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (grid[i][j] === 0) {
                    emptyCells.push({i, j});
                }
            }
        }

        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            grid[randomCell.i][randomCell.j] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    // Move tiles in a direction
    function moveTiles(direction) {
        if (gameOver) return false;

        let moved = false;
        const oldGrid = JSON.parse(JSON.stringify(grid));

        // Rotate the grid to simplify movement logic
        if (direction === 'right') {
            grid = grid.map(row => [...row].reverse());
        } else if (direction === 'up') {
            grid = transposeGrid(grid);
            grid = grid.map(row => [...row].reverse());
        } else if (direction === 'down') {
            grid = transposeGrid(grid).map(row => [...row].reverse());
        }

        // Process each row
        for (let i = 0; i < 4; i++) {
            // Remove zeros
            let row = grid[i].filter(val => val !== 0);

            // Merge tiles
            for (let j = 0; j < row.length - 1; j++) {
                if (row[j] === row[j + 1]) {
                    row[j] *= 2;
                    score += row[j];
                    row[j + 1] = 0;
                    j++;
                }
            }

            // Remove zeros again after merging
            row = row.filter(val => val !== 0);

            // Add zeros to the end
            while (row.length < 4) {
                row.push(0);
            }

            // Check if the row changed
            if (!arraysEqual(grid[i], row)) {
                moved = true;
            }

            grid[i] = row;
        }

        // Rotate back
        if (direction === 'right') {
            grid = grid.map(row => [...row].reverse());
        } else if (direction === 'up') {
            grid = grid.map(row => [...row].reverse());
            grid = transposeGrid(grid);
        } else if (direction === 'down') {
            grid = grid.map(row => [...row].reverse());
            grid = transposeGrid(grid);
        }

        if (moved) {
            scoreDisplay.textContent = score;
            addRandomTile();
            updateBoard();

            if (isGameOver()) {
                gameOver = true;
                gameOverDisplay.classList.remove('hidden');
            }
        }

        return moved;
    }

    // Helper function to transpose the grid
    function transposeGrid(matrix) {
        return matrix[0].map((_, i) => matrix.map(row => row[i]));
    }

    // Helper function to compare arrays
    function arraysEqual(a, b) {
        return a.length === b.length && a.every((val, i) => val === b[i]);
    }

    // Check if game is over
    function isGameOver() {
        // Check for empty cells
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (grid[i][j] === 0) {
                    return false;
                }
            }
        }

        // Check for possible merges
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 3; j++) {
                if (grid[i][j] === grid[i][j + 1]) {
                    return false;
                }
            }
        }

        for (let j = 0; j < 4; j++) {
            for (let i = 0; i < 3; i++) {
                if (grid[i][j] === grid[i + 1][j]) {
                    return false;
                }
            }
        }

        return true;
    }

    // Save game state
    function saveGame() {
        const gameState = {
            grid: grid,
            score: score
        };

        fetch('/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(gameState)
        })
        .then(response => response.text())
        .then(data => alert(data))
        .catch(error => console.error('Error:', error));
    }

    // Load game state
    function loadGame() {
        fetch('/load')
        .then(response => response.json())
        .then(data => {
            if (data.grid) {
                grid = data.grid;
                score = data.score;
                scoreDisplay.textContent = score;
                gameOver = false;
                gameOverDisplay.classList.add('hidden');
                updateBoard();
            } else {
                alert('No saved game found');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error loading game');
        });
    }

    // Event listeners
    document.addEventListener('keydown', (e) => {
        if (gameOver) return;

        switch (e.key) {
            case 'ArrowLeft':
                moveTiles('left');
                break;
            case 'ArrowRight':
                moveTiles('right');
                break;
            case 'ArrowUp':
                moveTiles('up');
                break;
            case 'ArrowDown':
                moveTiles('down');
                break;
        }
    });

    saveBtn.addEventListener('click', saveGame);
    loadBtn.addEventListener('click', loadGame);
    newGameBtn.addEventListener('click', initGame);
    restartBtn.addEventListener('click', initGame);

    // Start the game
    initGame();
});