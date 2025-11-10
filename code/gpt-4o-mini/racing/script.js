const lanes = [document.getElementById('lane1'), document.getElementById('lane2'), document.getElementById('lane3')];
const car = document.getElementById('car');
const speedDisplay = document.getElementById('speed');
const distanceDisplay = document.getElementById('distance');
let speed = 0;
let distance = 0;
let currentLane = 1; // 0-indexed

function gameLoop() {
    if (speed > 0) {
        distance += speed;
    }
    speedDisplay.innerText = 'Speed: ' + speed;
    distanceDisplay.innerText = 'Distance: ' + distance;
    requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
        speed += 10;
    } else if (event.key === 'ArrowDown') {
        speed = Math.max(0, speed - 10);
    } else if (event.key === 'ArrowLeft' && currentLane > 0) {
        currentLane--;
        car.style.left = (currentLane * 100) + 'px';
    } else if (event.key === 'ArrowRight' && currentLane < 2) {
        currentLane++;
        car.style.left = (currentLane * 100) + 'px';
    } else if (event.key === 's') {
        speed = 0;
    }
});

gameLoop();