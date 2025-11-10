const frog = document.getElementById('frog');
const platformsContainer = document.getElementById('platforms');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const jumpButton = document.getElementById('jump-button');

let score = 0;
let timer = 0;
let gameInterval, platformInterval;
const frogPosition = { left: 375, bottom: 0 };
const platforms = [];
const platformCount = 5;

function createPlatforms() {
    platformsContainer.innerHTML = '';
    for (let i = 0; i < platformCount; i++) {
        const platform = document.createElement('div');
        platform.classList.add('platform');
        platform.style.left = Math.random() * 700 + 'px';
        platform.style.bottom = Math.random() * (500 - 20) + 'px';
        platformsContainer.appendChild(platform);
        platforms.push(platform);
    }
}

function jump() {
    frog.style.transition = 'bottom 0.5s';
    frog.style.bottom = '100px';
    setTimeout(() => {
        checkLanding();
    }, 500);
}

function checkLanding() {
    frog.style.transition = 'bottom 0.5s';
    const frogRect = frog.getBoundingClientRect();
    let landed = false;

    platforms.forEach(platform => {
        const platformRect = platform.getBoundingClientRect();
        if (
            frogRect.left < platformRect.right &&
            frogRect.right > platformRect.left &&
            frogRect.bottom > platformRect.top
        ) {
            frog.style.bottom = platformRect.top - frogRect.height + 'px';
            score++;
            scoreDisplay.innerText = 'Score: ' + score;
            landed = true;
        }
    });

    if (!landed) {
        alert('You fell into the water! Game Over.');
        resetGame();
    } else {
        frog.style.bottom = '0';
    }
}

function resetGame() {
    score = 0;
    scoreDisplay.innerText = 'Score: 0';
    timer = 0;
    timerDisplay.innerText = 'Time: 0';
    clearInterval(gameInterval);
    clearInterval(platformInterval);
    createPlatforms();
    startTimer();
}

function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        timerDisplay.innerText = 'Time: ' + timer;
    }, 1000);
}

jumpButton.addEventListener('click', jump);
document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        jump();
    }
});

createPlatforms();
resetGame();