(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // Lane setup
  const LANE_COUNT = 3;
  const laneWidth = canvas.width / LANE_COUNT;
  const laneCenters = [
    laneWidth * 0.5,
    laneWidth * 1.5,
    laneWidth * 2.5
  ];

  // Car properties
  const car = {
    lane: 1, // center lane
    width: 44,
    height: 80,
    color: '#00bcd4',
    y: canvas.height - 120 // fixed vertical position
  };

  // Speed and distance
  let speed = 0;           // pixels per second, treated as m/s for simplicity
  const MAX_SPEED = 600;
  const SPEED_STEP = 40;
  let distance = 0;        // meters

  // Obstacles
  const obstacles = [];
  const SPAWN_INTERVAL = 900; // ms
  const START_DELAY = 1800;   // ms ensure start is free of obstacles
  let spawnTimer = 0;
  let gameStartedAt = performance.now();

  // Game state
  let lastTs = performance.now();
  let gameOver = false;

  // DOM refs
  const speedValEl = document.getElementById('speedVal');
  const distValEl = document.getElementById('distVal');
  const overlayEl = document.getElementById('overlay');
  const overlayTextEl = document.getElementById('overlayText');
  const restartBtn = document.getElementById('restartBtn');
  const playerNameInput = document.getElementById('playerName');
  const refreshScoresBtn = document.getElementById('refreshScoresBtn');
  const scoresListEl = document.getElementById('scoresList');

  // Event listeners
  window.addEventListener('keydown', onKeyDown);
  restartBtn.addEventListener('click', restart);
  refreshScoresBtn.addEventListener('click', loadScores);

  function onKeyDown(e) {
    if (gameOver && e.key.toLowerCase() === 'r') {
      restart();
      return;
    }
    if (gameOver) return;

    switch (e.key) {
      case 'ArrowUp':
        speed = Math.min(MAX_SPEED, speed + SPEED_STEP);
        break;
      case 'ArrowDown':
        speed = Math.max(0, speed - SPEED_STEP);
        break;
      case 'ArrowLeft':
        if (car.lane > 0) car.lane -= 1;
        break;
      case 'ArrowRight':
        if (car.lane < LANE_COUNT - 1) car.lane += 1;
        break;
      default: {
        const k = e.key.toLowerCase();
        if (k === 's') {
          speed = 0; // stop
        }
      }
    }
  }

  function restart() {
    // Reset state
    obstacles.length = 0;
    speed = 0;
    distance = 0;
    car.lane = 1;
    gameOver = false;
    overlayEl.classList.add('hidden');
    spawnTimer = 0;
    gameStartedAt = performance.now();
  }

  function drawRoad() {
    // Background road
    ctx.fillStyle = '#2c2c2c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Lane dividers
    ctx.strokeStyle = '#777';
    ctx.setLineDash([18, 18]);
    ctx.lineWidth = 2;
    for (let i = 1; i < LANE_COUNT; i++) {
      ctx.beginPath();
      const x = i * laneWidth;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawCar() {
    const cx = laneCenters[car.lane];
    const x = Math.round(cx - car.width / 2);
    const y = car.y;

    // car body
    ctx.fillStyle = car.color;
    ctx.fillRect(x, y, car.width, car.height);

    // windshield
    ctx.fillStyle = '#e0f7fa';
    ctx.fillRect(x + 6, y + 10, car.width - 12, 20);

    // tires
    ctx.fillStyle = '#111';
    ctx.fillRect(x - 6, y + 12, 6, 20);
    ctx.fillRect(x + car.width, y + 12, 6, 20);
    ctx.fillRect(x - 6, y + car.height - 32, 6, 20);
    ctx.fillRect(x + car.width, y + car.height - 32, 6, 20);
  }

  function spawnObstacles(dtMs) {
    const now = performance.now();
    if (now - gameStartedAt < START_DELAY) {
      return; // keep starting lanes free
    }
    spawnTimer += dtMs;
    if (spawnTimer < SPAWN_INTERVAL) return;
    spawnTimer = 0;

    // Decide number of lanes to spawn in: never 3
    // Distribution: 60% one lane, 30% two lanes, 10% zero
    const r = Math.random();
    let count = 1;
    if (r < 0.1) count = 0;
    else if (r < 0.4) count = 2;

    const lanes = [0, 1, 2];
    shuffle(lanes);
    const chosen = lanes.slice(0, count);

    for (const lane of chosen) {
      const kind = Math.random() < 0.65 ? 'slow' : 'dead';
      const size = kind === 'dead' ? { w: 48, h: 48 } : { w: 44, h: 36 };
      obstacles.push({
        lane,
        y: -size.h - 4, // start above the screen
        type: kind,
        w: size.w,
        h: size.h,
        hit: false
      });
    }
  }

  function updateObstacles(dt) {
    // Obstacles move backward relative to car's forward speed
    const dy = speed * dt; // pixels
    for (const ob of obstacles) {
      ob.y += dy;
    }
    // Remove off-screen obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      if (obstacles[i].y > canvas.height + 20) {
        obstacles.splice(i, 1);
      }
    }
  }

  function drawObstacles() {
    for (const ob of obstacles) {
      const cx = laneCenters[ob.lane];
      const x = Math.round(cx - ob.w / 2);
      const y = Math.round(ob.y);

      if (ob.type === 'dead') {
        ctx.fillStyle = '#e53935'; // lethal red
      } else {
        ctx.fillStyle = '#ffb300'; // slow-down orange
      }
      ctx.fillRect(x, y, ob.w, ob.h);

      // Add stripes for style
      ctx.fillStyle = '#333';
      ctx.fillRect(x + 8, y + 6, ob.w - 16, 6);
    }
  }

  function checkCollisions() {
    const carX = laneCenters[car.lane] - car.width / 2;
    const carY = car.y;
    const carW = car.width;
    const carH = car.height;

    for (const ob of obstacles) {
      if (ob.hit) continue;
      if (ob.lane !== car.lane) continue;

      const obX = laneCenters[ob.lane] - ob.w / 2;
      const obY = ob.y;

      if (rectsOverlap(carX, carY, carW, carH, obX, obY, ob.w, ob.h)) {
        if (ob.type === 'dead') {
          endGame();
          return;
        } else {
          // Slow down obstacle: apply immediate speed reduction and mark as hit
          speed = Math.max(0, speed - (SPEED_STEP * 1.5));
          ob.hit = true;
          // Visually fade it
          ob.type = 'slow_hit';
        }
      }
    }
  }

  function drawSlowHitEffects() {
    // Render slow-hit obstacles differently and let them fade out quickly
    for (const ob of obstacles) {
      if (ob.hit) {
        ctx.globalAlpha = 0.5;
        const cx = laneCenters[ob.lane];
        const x = Math.round(cx - ob.w / 2);
        const y = Math.round(ob.y);
        ctx.fillStyle = '#ffc107';
        ctx.fillRect(x, y, ob.w, ob.h);
        ctx.globalAlpha = 1.0;
      }
    }
  }

  function endGame() {
    gameOver = true;
    overlayEl.classList.remove('hidden');
    overlayTextEl.textContent = `Game Over! Distance: ${formatNumber(distance)} m`;
    submitScore();
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return (
      ax < bx + bw &&
      ax + aw > bx &&
      ay < by + bh &&
      ay + ah > by
    );
    }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function formatNumber(n) {
    return Math.round(n);
  }

  function updateHud() {
    speedValEl.textContent = formatNumber(speed);
    distValEl.textContent = formatNumber(distance);
  }

  function submitScore() {
    const name = (playerNameInput.value || 'Player').trim();
    const payload = {
      name,
      distance: distance
    };
    fetch('/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(r => r.json())
      .then(() => {
        loadScores();
      })
      .catch(() => {});
  }

  function loadScores() {
    fetch('/scores')
      .then(r => r.json())
      .then(list => {
        scoresListEl.innerHTML = '';
        list.forEach(s => {
          const li = document.createElement('li');
          const name = document.createElement('span');
          const dist = document.createElement('span');
          name.textContent = s.name;
          dist.textContent = `${formatNumber(s.distance)} m`;
          li.appendChild(name);
          li.appendChild(dist);
          scoresListEl.appendChild(li);
        });
      })
      .catch(() => {});
  }

  function gameLoop(ts) {
    const dtMs = ts - lastTs;
    const dt = dtMs / 1000.0;
    lastTs = ts;

    if (!gameOver) {
      // Advance distance by speed
      distance += speed * dt;

      // Spawn and move obstacles
      spawnObstacles(dtMs);
      updateObstacles(dt);

      // Check collisions
      checkCollisions();
    }

    // Draw
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRoad();
    drawObstacles();
    drawCar();
    drawSlowHitEffects();

    // HUD
    updateHud();

    requestAnimationFrame(gameLoop);
  }

  // Initialize
  loadScores();
  requestAnimationFrame(gameLoop);
})();