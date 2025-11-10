(function () {
  "use strict";

  // Canvas and Context
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  // HUD elements
  const scoreEl = document.getElementById("score");
  const timeEl = document.getElementById("time");
  const bestScoreEl = document.getElementById("bestScore");
  const bestTimeEl = document.getElementById("bestTime");
  const overlay = document.getElementById("overlay");
  const startBtn = document.getElementById("startBtn");
  const gameover = document.getElementById("gameover");
  const finalScoreEl = document.getElementById("finalScore");
  const finalTimeEl = document.getElementById("finalTime");
  const restartBtn = document.getElementById("restartBtn");

  // Constants
  const W = canvas.width;
  const H = canvas.height;
  const WATER_Y = H; // water is below the bottom edge
  const GRAVITY = 0.6;

  const FROG = {
    width: 34,
    height: 28,
    moveSpeed: 3.5,
    friction: 0.84,
    airAccel: 0.22,
    maxAirSpeed: 4.0,
    forwardBoost: 3.0,     // ensures "automatically jumps forward"
    horizPower: 6.0,       // additional horizontal burst from aim
    minJump: 7.5,
    maxJump: 14.0,
    chargeTimeMs: 500
  };

  const PLATFORM = {
    minWidth: 90,
    maxWidth: 200,
    height: 16,
    minSpeed: 0.8,
    maxSpeed: 2.4,
    minRange: 80,
    maxRange: 220
  };

  const COLORS = {
    skyTop: "#1a2e62",
    skyBottom: "#09132b",
    water: "#1450a3",
    waterEdge: "#1b7bd8",
    platform: "#8d5a33",
    platformEdge: "#a67143",
    frogBody: "#43d66b",
    frogEye: "#0b2a18",
    aim: "#ff7a66",
    aimDark: "#c95042",
    textShadow: "rgba(0,0,0,0.45)"
  };

  // Game State
  const STATE = {
    MENU: "menu",
    PLAYING: "playing",
    GAMEOVER: "gameover"
  };
  let gameState = STATE.MENU;

  // Input
  const keys = Object.create(null);
  let spaceDown = false;
  let spacePrev = false;

  // World Entities
  let frog;
  let platforms = [];

  // Gameplay
  let score = 0;
  let lastLandedPlatformId = null;
  let startTimeMs = 0;
  let elapsedMs = 0;
  let bestScore = parseInt(localStorage.getItem("frog_best_score") || "0", 10);
  let bestTime = parseFloat(localStorage.getItem("frog_best_time") || "0") || 0.0;

  // Utility
  function randRange(min, max) {
    return Math.random() * (max - min) + min;
  }
  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }
  function nowMs() {
    return performance.now();
  }

  // Platform structure
  function makePlatform(id, x, y, w, type, speed, min, max, dir) {
    return {
      id,
      x,
      y,
      w,
      h: PLATFORM.height,
      type,     // "h" or "v"
      speed,
      min,
      max,
      dir,
      prevX: x,
      prevY: y
    };
  }

  // Create initial set of platforms
  function createPlatforms() {
    platforms.length = 0;

    // Starting platform (static)
    let startW = 160;
    let startX = W / 2 - startW / 2;
    let startY = H - 70;
    platforms.push(makePlatform(0, startX, startY, startW, "h", 0, startX, startX, 0));

    // Create moving platforms at various heights
    let id = 1;
    const heights = [120, 180, 240, 300, 360, 420, 480];
    for (let i = 0; i < 9; i++) {
      const y = heights[Math.floor(Math.random() * heights.length)] + randRange(-10, 10);
      const w = randRange(PLATFORM.minWidth, PLATFORM.maxWidth);
      const type = Math.random() < 0.5 ? "h" : "v";
      const speed = randRange(PLATFORM.minSpeed, PLATFORM.maxSpeed);
      const range = randRange(PLATFORM.minRange, PLATFORM.maxRange);
      const dir = Math.random() < 0.5 ? -1 : 1;

      if (type === "h") {
        const minX = 30;
        const maxX = W - w - 30;
        const center = randRange(minX + range / 2, maxX - range / 2);
        const min = clamp(center - range / 2, minX, maxX);
        const max = clamp(center + range / 2, minX, maxX);
        const x = randRange(min, max);
        platforms.push(makePlatform(id++, x, y, w, "h", speed, min, max, dir));
      } else {
        const minY = 70;
        const maxY = H - 120;
        const center = clamp(y, minY + range / 2, maxY - range / 2);
        const min = clamp(center - range / 2, minY, maxY);
        const max = clamp(center + range / 2, minY, maxY);
        const x = randRange(30, W - w - 30);
        const initY = randRange(min, max);
        platforms.push(makePlatform(id++, x, initY, w, "v", speed, min, max, dir));
      }
    }
  }

  function resetFrog() {
    frog = {
      x: W / 2 - FROG.width / 2,
      y: H - 70 - FROG.height,
      w: FROG.width,
      h: FROG.height,
      vx: 0,
      vy: 0,
      prevX: 0,
      prevY: 0,
      onPlatform: true,
      platformId: 0,
      facing: 1, // 1 right, -1 left
      charging: false,
      chargeStartMs: 0,
      aimFactor: 0  // -1..1 horizontal aim while charging
    };
  }

  function resetGame() {
    score = 0;
    lastLandedPlatformId = null;
    elapsedMs = 0;
    createPlatforms();
    resetFrog();
    startTimeMs = nowMs();
    updateHud();
  }

  function startGame() {
    resetGame();
    gameState = STATE.PLAYING;
    overlay.classList.remove("visible");
    gameover.classList.remove("visible");
  }

  function endGame() {
    gameState = STATE.GAMEOVER;
    // Save bests
    const seconds = elapsedMs / 1000.0;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("frog_best_score", String(bestScore));
    }
    if (seconds > bestTime) {
      bestTime = seconds;
      localStorage.setItem("frog_best_time", String(bestTime));
    }
    finalScoreEl.textContent = String(score);
    finalTimeEl.textContent = seconds.toFixed(1) + "s";
    updateHud();
    gameover.classList.add("visible");
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    const seconds = elapsedMs / 1000.0;
    timeEl.textContent = seconds.toFixed(1) + "s";
    bestScoreEl.textContent = String(bestScore);
    bestTimeEl.textContent = bestTime.toFixed(1) + "s";
  }

  // Input handling
  function setKey(e, isDown) {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      e.preventDefault();
    }
    if (isDown && gameState === STATE.MENU && code === "Space") {
      startGame();
      return;
    }
    if (isDown && code === "KeyR") {
      // immediate restart
      startGame();
      return;
    }

    keys[code] = isDown;
  }

  document.addEventListener("keydown", (e) => setKey(e, true));
  document.addEventListener("keyup", (e) => setKey(e, false));
  startBtn.addEventListener("click", () => startGame());
  restartBtn.addEventListener("click", () => startGame());

  // Game Loop
  let lastFrameMs = nowMs();
  function loop() {
    const t = nowMs();
    const dtMs = t - lastFrameMs;
    const dt = Math.min(dtMs, 40) / 16.6667; // clamp to avoid huge steps, normalize to ~60fps units
    lastFrameMs = t;

    if (gameState === STATE.PLAYING) {
      elapsedMs += dtMs;
      update(dt);
      updateHud();
    }

    draw();

    requestAnimationFrame(loop);
  }

  // Update world
  function update(dt) {
    // Space pressed detection
    spaceDown = !!(keys["Space"]);
    const spacePressed = spaceDown && !spacePrev;
    const spaceReleased = !spaceDown && spacePrev;
    spacePrev = spaceDown;

    // Move platforms and compute their delta
    for (let p of platforms) {
      p.prevX = p.x;
      p.prevY = p.y;
      if (p.type === "h") {
        p.x += p.dir * p.speed * dt;
        if (p.x <= p.min) { p.x = p.min; p.dir = 1; }
        if (p.x >= p.max) { p.x = p.max; p.dir = -1; }
      } else if (p.type === "v") {
        p.y += p.dir * p.speed * dt;
        if (p.y <= p.min) { p.y = p.min; p.dir = 1; }
        if (p.y >= p.max) { p.y = p.max; p.dir = -1; }
      }
    }

    // Inputs
    const left = !!(keys["ArrowLeft"] || keys["KeyA"]);
    const right = !!(keys["ArrowRight"] || keys["KeyD"]);

    // Update frog
    frog.prevX = frog.x;
    frog.prevY = frog.y;

    if (frog.onPlatform) {
      // Follow platform motion
      const platform = platforms.find(p => p.id === frog.platformId);
      if (platform) {
        const dx = platform.x - platform.prevX;
        const dy = platform.y - platform.prevY;
        frog.x += dx;
        frog.y = platform.y - frog.h;
      }

      // Ground movement
      if (left) {
        frog.x -= FROG.moveSpeed * dt;
        frog.facing = -1;
      } else if (right) {
        frog.x += FROG.moveSpeed * dt;
        frog.facing = 1;
      } else {
        // slight friction for standing movement velocity
        frog.vx *= FROG.friction;
      }

      frog.x = clamp(frog.x, 0, W - frog.w);

      // Charging logic
      if (!frog.charging && spacePressed) {
        frog.charging = true;
        frog.chargeStartMs = nowMs();
        frog.aimFactor = 0; // reset aim each charge
      }
      if (frog.charging) {
        // adjust aim while charging
        if (left) frog.aimFactor -= 0.06 * dt;
        if (right) frog.aimFactor += 0.06 * dt;
        frog.aimFactor = clamp(frog.aimFactor, -1, 1);

        if (spaceReleased) {
          // compute jump velocities
          const elapsed = nowMs() - frog.chargeStartMs;
          const tCharge = clamp(elapsed / FROG.chargeTimeMs, 0, 1);
          const jumpV = FROG.minJump + tCharge * (FROG.maxJump - FROG.minJump);
          frog.vy = -jumpV;
          frog.vx = frog.facing * FROG.forwardBoost + frog.aimFactor * FROG.horizPower;

          frog.onPlatform = false;
          frog.platformId = -1;
          frog.charging = false;
        }
      }
    } else {
      // Air physics
      if (left) {
        frog.vx = Math.max(frog.vx - FROG.airAccel * dt, -FROG.maxAirSpeed);
      } else if (right) {
        frog.vx = Math.min(frog.vx + FROG.airAccel * dt, FROG.maxAirSpeed);
      }
      frog.vy += GRAVITY * dt;
      frog.x += frog.vx * dt;
      frog.y += frog.vy * dt;

      // Boundaries
      if (frog.x < 0) { frog.x = 0; frog.vx *= -0.3; }
      if (frog.x + frog.w > W) { frog.x = W - frog.w; frog.vx *= -0.3; }

      // Landing detection
      const prevBottom = frog.prevY + frog.h;
      const bottom = frog.y + frog.h;
      if (frog.vy >= 0) {
        for (let p of platforms) {
          // Only check if we are above the platform and passed through top
          if (prevBottom <= p.y && bottom >= p.y) {
            // Horizontal overlap
            if ((frog.x + frog.w) > p.x && frog.x < (p.x + p.w)) {
              // Land
              frog.y = p.y - frog.h;
              frog.vy = 0;
              frog.onPlatform = true;
              frog.platformId = p.id;

              if (lastLandedPlatformId === null || lastLandedPlatformId !== p.id) {
                score += 1;
                lastLandedPlatformId = p.id;
              }
              break;
            }
          }
        }
      }
    }

    // Fall into water
    if (frog.y > WATER_Y) {
      endGame();
      return;
    }
  }

  // Drawing helpers
  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, COLORS.skyTop);
    g.addColorStop(1, COLORS.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Water
    const waterHeight = Math.max(0, H - WATER_Y);
    if (waterHeight > 0) {
      const wg = ctx.createLinearGradient(0, WATER_Y - 80, 0, H);
      wg.addColorStop(0, COLORS.waterEdge);
      wg.addColorStop(1, COLORS.water);
      ctx.fillStyle = wg;
      ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
    } else {
      // Decorative water sheen at bottom
      const wg2 = ctx.createLinearGradient(0, H - 90, 0, H);
      wg2.addColorStop(0, "rgba(20,80,163,0)");
      wg2.addColorStop(1, "rgba(20,80,163,0.35)");
      ctx.fillStyle = wg2;
      ctx.fillRect(0, H - 90, W, 90);
    }
  }

  function drawPlatform(p) {
    ctx.save();
    // base
    ctx.fillStyle = COLORS.platform;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    // top edge
    ctx.fillStyle = COLORS.platformEdge;
    ctx.fillRect(p.x, p.y, p.w, 4);
    // shadow
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#000";
    ctx.fillRect(p.x, p.y + p.h, p.w, 6);
    ctx.restore();

    // Movement range guide (subtle)
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = "#ffffff";
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (p.type === "h") {
      ctx.moveTo(p.min, p.y + p.h / 2);
      ctx.lineTo(p.max + p.w, p.y + p.h / 2);
    } else {
      ctx.moveTo(p.x + p.w / 2, p.min);
      ctx.lineTo(p.x + p.w / 2, p.max + p.h);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawFrog() {
    const x = frog.x;
    const y = frog.y;
    const w = frog.w;
    const h = frog.h;

    // Shadow
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 2, w * 0.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Body
    ctx.save();
    ctx.fillStyle = COLORS.frogBody;
    ctx.strokeStyle = "#2aa654";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const radius = Math.min(w, h) / 2;
    roundRect(ctx, x, y, w, h, radius * 0.35);
    ctx.fill();
    ctx.stroke();

    // Eyes
    const eyeOffsetX = frog.facing >= 0 ? w * 0.22 : w * 0.78;
    const eyeY = y + h * 0.25;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x + eyeOffsetX, eyeY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.frogEye;
    ctx.beginPath();
    ctx.arc(x + eyeOffsetX + (frog.facing >= 0 ? 1.5 : -1.5), eyeY, 2, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = "#0b2a18";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const mouthY = y + h * 0.68;
    ctx.moveTo(x + w * 0.3, mouthY);
    ctx.quadraticCurveTo(x + w * 0.5, mouthY + 3, x + w * 0.7, mouthY);
    ctx.stroke();

    ctx.restore();

    // Aim indicator when charging
    if (frog.onPlatform && frog.charging) {
      const elapsed = nowMs() - frog.chargeStartMs;
      const tCharge = clamp(elapsed / FROG.chargeTimeMs, 0, 1);
      const vy = -(FROG.minJump + tCharge * (FROG.maxJump - FROG.minJump));
      const vx = frog.facing * FROG.forwardBoost + frog.aimFactor * FROG.horizPower;

      const cx = x + w / 2;
      const cy = y + h / 2 - 4;
      const len = clamp(Math.hypot(vx, vy) * 12, 8, 160);
      const angle = Math.atan2(vy, vx);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // Arrow line
      const grad = ctx.createLinearGradient(0, 0, len, 0);
      grad.addColorStop(0, COLORS.aim);
      grad.addColorStop(1, COLORS.aimDark);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();

      // Arrow head
      ctx.fillStyle = COLORS.aim;
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.lineTo(len - 10, 5);
      ctx.lineTo(len - 10, -5);
      ctx.closePath();
      ctx.fill();

      // Power ticks
      ctx.globalAlpha = 0.35;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(len, -7);
      ctx.stroke();

      ctx.restore();
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function draw() {
    drawBackground();

    // Platforms
    for (let p of platforms) {
      drawPlatform(p);
    }

    // Frog
    drawFrog();

    // Overlays text hints for playing
    if (gameState === STATE.PLAYING) {
      ctx.save();
      ctx.font = "600 14px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.textAlign = "right";
      ctx.fillText("R to restart", W - 12, 20);
      ctx.restore();
    }

    // Toggle overlay visibility depending on state
    if (gameState === STATE.MENU) {
      overlay.classList.add("visible");
      gameover.classList.remove("visible");
    } else if (gameState === STATE.GAMEOVER) {
      overlay.classList.remove("visible");
      gameover.classList.add("visible");
    } else {
      overlay.classList.remove("visible");
      gameover.classList.remove("visible");
    }
  }

  // Initialize and run
  function init() {
    // Preload best scores
    updateHud();
    // Show menu overlay
    overlay.classList.add("visible");
    gameover.classList.remove("visible");
    // Prepare world
    createPlatforms();
    resetFrog();
    // Start loop
    requestAnimationFrame(loop);
  }

  init();
})();