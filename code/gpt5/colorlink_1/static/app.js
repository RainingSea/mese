// Simple client for Color Link Puzzle

const API = {
  me: () => fetch('/api/me').then(r => r.json()),
  login: (username, password) => fetch('/api/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password})
  }).then(r => r.json()),
  register: (username, password) => fetch('/api/register', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password})
  }).then(r => r.json()),
  logout: () => fetch('/api/logout', {method: 'POST'}).then(r => r.json()),
  highscores: () => fetch('/api/highscores').then(r => r.json()),
  submitScore: (score, level) => fetch('/api/submit_score', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({score, level})
  }).then(r => r.json())
};

const UI = {
  screens: {
    menu: document.getElementById('menu-screen'),
    auth: document.getElementById('auth-screen'),
    game: document.getElementById('game-screen'),
    highscores: document.getElementById('highscores-screen')
  },
  buttons: {
    navMenu: document.getElementById('nav-menu'),
    navHighscores: document.getElementById('nav-highscores'),
    navLogin: document.getElementById('nav-login'),
    navLogout: document.getElementById('nav-logout'),
    start: document.getElementById('start-game'),
    viewHighScores: document.getElementById('view-highscores'),
    backToMenu: document.getElementById('back-to-menu'),
    login: document.getElementById('login-btn'),
    register: document.getElementById('register-btn'),
    endGame: document.getElementById('end-game'),
    powerHammer: document.getElementById('power-hammer'),
    powerBomb: document.getElementById('power-bomb')
  },
  inputs: {
    loginUser: document.getElementById('login-username'),
    loginPass: document.getElementById('login-password'),
    regUser: document.getElementById('register-username'),
    regPass: document.getElementById('register-password')
  },
  messages: {
    login: document.getElementById('login-message'),
    register: document.getElementById('register-message')
  },
  labels: {
    userDisplay: document.getElementById('user-display'),
    level: document.getElementById('hud-level'),
    score: document.getElementById('hud-score'),
    target: document.getElementById('hud-target'),
    chains: document.getElementById('hud-chains'),
    hammerCount: document.getElementById('hammer-count'),
    bombCount: document.getElementById('bomb-count')
  },
  grid: document.getElementById('grid'),
  banner: document.getElementById('level-banner'),
  highscoresList: document.getElementById('highscores-list')
};

function showScreen(name) {
  Object.values(UI.screens).forEach(el => el.classList.add('hidden'));
  UI.screens[name].classList.remove('hidden');
}

function setAuthUI(user) {
  if (user && user.authenticated) {
    UI.buttons.navLogin.classList.add('hidden');
    UI.buttons.navLogout.classList.remove('hidden');
    UI.labels.userDisplay.textContent = user.username;
  } else {
    UI.buttons.navLogin.classList.remove('hidden');
    UI.buttons.navLogout.classList.add('hidden');
    UI.labels.userDisplay.textContent = '';
  }
}

function formatTime(ts) {
  const d = new Date(ts * 1000);
  return d.toLocaleString();
}

async function loadHighScores() {
  UI.highscoresList.innerHTML = '';
  const header = document.createElement('div');
  header.className = 'hs-row header';
  header.innerHTML = `<div>#</div><div>User</div><div>Score</div><div>Level</div><div>Time</div>`;
  UI.highscoresList.appendChild(header);

  const res = await API.highscores();
  if (!res.ok) {
    const row = document.createElement('div');
    row.className = 'hs-empty';
    row.textContent = 'Failed to load high scores';
    UI.highscoresList.appendChild(row);
    return;
  }
  const scores = res.scores || [];
  if (scores.length === 0) {
    const row = document.createElement('div');
    row.className = 'hs-empty';
    row.textContent = 'No scores yet. Be the first to play!';
    UI.highscoresList.appendChild(row);
    return;
  }
  scores.forEach((s, idx) => {
    const row = document.createElement('div');
    row.className = 'hs-row';
    row.innerHTML = `
      <div>${idx + 1}</div>
      <div>${s.username}</div>
      <div>${s.score}</div>
      <div>${s.level}</div>
      <div>${formatTime(s.time || 0)}</div>`;
    UI.highscoresList.appendChild(row);
  });
}

class Game {
  constructor() {
    this.levelIndex = 0;
    this.levels = [
      {rows: 6, cols: 6, colors: 4, target: 200},
      {rows: 7, cols: 7, colors: 5, target: 500},
      {rows: 8, cols: 8, colors: 6, target: 900},
      {rows: 9, cols: 9, colors: 6, target: 1400},
      {rows: 10, cols: 10, colors: 7, target: 2000}
    ];
    this.score = 0;
    this.chains = 0;
    this.colors = ['red','blue','green','yellow','purple','orange','pink','teal'];
    this.grid = [];
    this.path = [];
    this.dragging = false;
    this.startColor = null;
    this.power = null; // 'hammer' or 'bomb'
    this.powerCounts = {hammer: 1, bomb: 1};
    this.updating = false;
  }

  get level() { return this.levels[this.levelIndex]; }

  mount() {
    this.bindEvents();
    this.startLevel(0);
    this.updateHUD();
  }

  bindEvents() {
    UI.grid.addEventListener('mousedown', this.onPointerDown);
    UI.grid.addEventListener('mousemove', this.onPointerMove);
    document.addEventListener('mouseup', this.onPointerUp);

    UI.grid.addEventListener('touchstart', this.onPointerDown, {passive: false});
    UI.grid.addEventListener('touchmove', this.onPointerMove, {passive: false});
    document.addEventListener('touchend', this.onPointerUp);

    UI.buttons.powerHammer.addEventListener('click', () => this.togglePower('hammer'));
    UI.buttons.powerBomb.addEventListener('click', () => this.togglePower('bomb'));
  }

  togglePower(name) {
    if (this.updating) return;
    if (this.powerCounts[name] <= 0) return;
    this.power = (this.power === name) ? null : name;
    UI.buttons.powerHammer.classList.toggle('primary', this.power === 'hammer');
    UI.buttons.powerBomb.classList.toggle('primary', this.power === 'bomb');
  }

  startLevel(index) {
    this.levelIndex = Math.min(index, this.levels.length - 1);
    UI.grid.style.gridTemplateColumns = `repeat(${this.level.cols}, var(--tile-size))`;
    this.generateBoard();
    this.renderGrid();
    this.flashBanner(`Level ${this.levelIndex + 1} - Target ${this.level.target}`);
    this.updateHUD();
  }

  nextLevel() {
    const next = Math.min(this.levelIndex + 1, this.levels.length - 1);
    if (next === this.levelIndex) {
      this.flashBanner('Max level reached, keep scoring!');
      return;
    }
    this.powerCounts.hammer += 1;
    this.powerCounts.bomb += 1;
    this.startLevel(next);
  }

  resetGame() {
    this.score = 0;
    this.chains = 0;
    this.powerCounts = {hammer: 1, bomb: 1};
    this.power = null;
    this.startLevel(0);
    this.updateHUD();
  }

  generateBoard() {
    const {rows, cols, colors} = this.level;
    this.grid = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push(this.randColor(colors));
      }
      this.grid.push(row);
    }
  }

  randColor(limit) {
    const idx = Math.floor(Math.random() * limit);
    return this.colors[idx];
  }

  renderGrid() {
    UI.grid.innerHTML = '';
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[0].length; c++) {
        const tile = document.createElement('div');
        tile.className = `tile color-${this.grid[r][c]}`;
        tile.dataset.row = r;
        tile.dataset.col = c;
        UI.grid.appendChild(tile);
      }
    }
  }

  updateHUD() {
    UI.labels.level.textContent = String(this.levelIndex + 1);
    UI.labels.score.textContent = String(this.score);
    UI.labels.target.textContent = String(this.level.target);
    UI.labels.chains.textContent = String(this.chains);
    UI.labels.hammerCount.textContent = String(this.powerCounts.hammer);
    UI.labels.bombCount.textContent = String(this.powerCounts.bomb);
  }

  flashBanner(text) {
    UI.banner.textContent = text;
    UI.banner.classList.remove('hidden');
    setTimeout(() => UI.banner.classList.add('hidden'), 1600);
  }

  tileAtEvent(evt) {
    const touch = evt.touches && evt.touches[0];
    const target = document.elementFromPoint(
      touch ? touch.clientX : evt.clientX,
      touch ? touch.clientY : evt.clientY
    );
    if (target && target.classList.contains('tile')) return target;
    return null;
  }

  onPointerDown = (evt) => {
    evt.preventDefault();
    if (this.updating) return;
    const tile = this.tileAtEvent(evt);
    if (!tile) return;

    const r = parseInt(tile.dataset.row, 10);
    const c = parseInt(tile.dataset.col, 10);

    if (this.power === 'hammer') {
      if (this.powerCounts.hammer > 0) {
        this.useHammer(r, c);
        this.power = null;
        UI.buttons.powerHammer.classList.remove('primary');
      }
      return;
    } else if (this.power === 'bomb') {
      if (this.powerCounts.bomb > 0) {
        this.useBomb(r, c);
        this.power = null;
        UI.buttons.powerBomb.classList.remove('primary');
      }
      return;
    }

    this.dragging = true;
    this.path = [{r, c}];
    this.startColor = this.grid[r][c];
    tile.classList.add('selected');
  }

  onPointerMove = (evt) => {
    if (!this.dragging || this.updating) return;
    evt.preventDefault();
    const tile = this.tileAtEvent(evt);
    if (!tile) return;
    const r = parseInt(tile.dataset.row, 10);
    const c = parseInt(tile.dataset.col, 10);

    const last = this.path[this.path.length - 1];
    if (last && last.r === r && last.c === c) return;

    const isInPath = this.path.findIndex(p => p.r === r && p.c === c);
    const isAdjacent = (a, b) => {
      const dr = Math.abs(a.r - b.r);
      const dc = Math.abs(a.c - b.c);
      return (dr + dc === 1);
    };

    if (isInPath >= 0) {
      // Allow backtracking one step
      if (isInPath === this.path.length - 2) {
        const removed = this.path.pop();
        const el = this.tileEl(removed.r, removed.c);
        if (el) el.classList.remove('selected');
      }
      return;
    }

    if (this.grid[r][c] !== this.startColor) return;
    if (!isAdjacent({r, c}, last)) return;

    this.path.push({r, c});
    tile.classList.add('selected');
  }

  onPointerUp = (evt) => {
    if (!this.dragging || this.updating) return;
    this.dragging = false;

    const unique = new Set(this.path.map(p => `${p.r},${p.c}`));
    if (unique.size >= 2) {
      this.clearSelected();
    } else {
      // Reset selection
      this.path.forEach(p => {
        const el = this.tileEl(p.r, p.c);
        if (el) el.classList.remove('selected');
      });
      this.path = [];
    }
  }

  tileEl(r, c) {
    return UI.grid.querySelector(`.tile[data-row="${r}"][data-col="${c}"]`);
  }

  clearSelected() {
    this.updating = true;
    this.chains += 1;

    const cleared = [...this.path];
    const color = this.startColor;
    // Visual clearing
    cleared.forEach(p => {
      const el = this.tileEl(p.r, p.c);
      if (el) {
        el.classList.add('clearing');
        el.classList.remove('selected');
      }
    });

    const blocks = cleared.length;
    const base = blocks * 10;
    const chainBonus = Math.max(0, (blocks - 3)) * 5;
    const scoreGain = base + chainBonus;
    this.score += scoreGain;

    if (blocks >= 6) {
      // Reward a hammer on long clears
      this.powerCounts.hammer += 1;
      this.flashBanner('Bonus: +1 Hammer!');
    }

    setTimeout(() => {
      // Remove from grid (mark as null)
      cleared.forEach(p => this.grid[p.r][p.c] = null);
      // Gravity and refill
      this.gravity();
      this.refill();
      this.renderGrid(); // re-render to keep DOM in sync after refills
      this.updateHUD();
      this.checkLevelProgress();
      this.updating = false;
      this.path = [];
      this.startColor = null;
    }, 250);
  }

  gravity() {
    const rows = this.grid.length;
    const cols = this.grid[0].length;
    for (let c = 0; c < cols; c++) {
      let write = rows - 1;
      for (let r = rows - 1; r >= 0; r--) {
        if (this.grid[r][c] !== null) {
          this.grid[write][c] = this.grid[r][c];
          if (write !== r) this.grid[r][c] = null;
          write--;
        }
      }
    }
  }

  refill() {
    const {colors} = this.level;
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[0].length; c++) {
        if (this.grid[r][c] === null) {
          this.grid[r][c] = this.randColor(colors);
        }
      }
    }
  }

  useHammer(r, c) {
    if (this.grid[r][c] == null) return;
    this.powerCounts.hammer -= 1;
    const el = this.tileEl(r, c);
    if (el) el.classList.add('clearing');
    setTimeout(() => {
      this.grid[r][c] = null;
      this.gravity();
      this.refill();
      this.renderGrid();
      this.score += 8; // small score for single removal
      this.updateHUD();
    }, 180);
  }

  useBomb(r, c) {
    this.powerCounts.bomb -= 1;
    const coords = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr >= 0 && rr < this.grid.length && cc >= 0 && cc < this.grid[0].length) {
          coords.push({r: rr, c: cc});
        }
      }
    }
    coords.forEach(p => {
      const el = this.tileEl(p.r, p.c);
      if (el) el.classList.add('clearing');
      this.grid[p.r][p.c] = null;
    });
    setTimeout(() => {
      this.gravity();
      this.refill();
      this.renderGrid();
      this.score += coords.length * 6;
      this.updateHUD();
    }, 220);
  }

  checkLevelProgress() {
    if (this.score >= this.level.target) {
      this.flashBanner(`Level ${this.levelIndex + 1} complete!`);
      setTimeout(() => this.nextLevel(), 900);
    }
  }

  async endGameSubmit() {
    try {
      const res = await API.me();
      if (res.ok && res.authenticated) {
        const out = await API.submitScore(this.score, this.levelIndex + 1);
        if (out.ok) this.flashBanner('Score submitted');
        else this.flashBanner('Submit failed');
      } else {
        this.flashBanner('Login to submit score');
      }
    } catch (e) {
      this.flashBanner('Submit failed');
    }
  }
}

let game = null;

// Global UI wiring
function initUI() {
  UI.buttons.navMenu.addEventListener('click', () => showScreen('menu'));
  UI.buttons.navHighscores.addEventListener('click', async () => {
    showScreen('highscores');
    await loadHighScores();
  });
  UI.buttons.navLogin.addEventListener('click', () => showScreen('auth'));
  UI.buttons.navLogout.addEventListener('click', async () => {
    await API.logout();
    setAuthUI(null);
    showScreen('menu');
  });

  UI.buttons.start.addEventListener('click', () => {
    showScreen('game');
    if (!game) {
      game = new Game();
      game.mount();
    } else {
      game.resetGame();
    }
  });
  UI.buttons.viewHighScores.addEventListener('click', async () => {
    showScreen('highscores');
    await loadHighScores();
  });
  UI.buttons.backToMenu.addEventListener('click', () => showScreen('menu'));

  UI.buttons.login.addEventListener('click', async () => {
    UI.messages.login.textContent = '';
    const u = UI.inputs.loginUser.value.trim();
    const p = UI.inputs.loginPass.value.trim();
    const res = await API.login(u, p);
    if (res.ok) {
      setAuthUI({authenticated: true, username: res.username});
      UI.inputs.loginUser.value = '';
      UI.inputs.loginPass.value = '';
      UI.messages.login.textContent = 'Login successful';
      showScreen('menu');
    } else {
      UI.messages.login.textContent = res.error || 'Login failed';
    }
  });
  UI.buttons.register.addEventListener('click', async () => {
    UI.messages.register.textContent = '';
    const u = UI.inputs.regUser.value.trim();
    const p = UI.inputs.regPass.value.trim();
    const res = await API.register(u, p);
    if (res.ok) {
      setAuthUI({authenticated: true, username: res.username});
      UI.inputs.regUser.value = '';
      UI.inputs.regPass.value = '';
      UI.messages.register.textContent = 'Registration successful';
      showScreen('menu');
    } else {
      UI.messages.register.textContent = res.error || 'Registration failed';
    }
  });

  UI.buttons.endGame.addEventListener('click', async () => {
    if (game) {
      await game.endGameSubmit();
      game.resetGame();
      showScreen('menu');
    }
  });
}

async function boot() {
  initUI();
  const me = await API.me();
  if (me.ok && me.authenticated) setAuthUI(me);
  showScreen('menu');
}

boot();