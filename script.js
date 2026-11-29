const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const speedEl = document.getElementById('speed');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const startBtn = document.getElementById('startBtn');

const LANES = 3;
const ROAD_X = 40;
const ROAD_W = W - 80;
const LANE_W = ROAD_W / LANES;
const CAR_W = 44;
const CAR_H = 76;

let player, enemies, lineOffset, speed, score, best, running, spawnTimer, keys, trees;
best = Number(localStorage.getItem('nasrullahRacingBest') || 0);
bestEl.textContent = best;
keys = { left: false, right: false };

function laneCenter(i) {
  return ROAD_X + LANE_W * i + LANE_W / 2;
}

function reset() {
  player = { x: laneCenter(1), y: H - CAR_H - 20, vx: 0 };
  enemies = [];
  trees = [];
  for (let i = 0; i < 8; i++) {
    trees.push({ x: Math.random() < 0.5 ? 12 + Math.random() * 14 : W - 26 - Math.random() * 14, y: Math.random() * H });
  }
  lineOffset = 0;
  speed = 4;
  score = 0;
  spawnTimer = 0;
  scoreEl.textContent = 0;
}

function drawCar(x, y, color, isPlayer) {
  const left = x - CAR_W / 2;
  ctx.fillStyle = '#111';
  ctx.fillRect(left - 4, y + 10, 6, 18);
  ctx.fillRect(left + CAR_W - 2, y + 10, 6, 18);
  ctx.fillRect(left - 4, y + CAR_H - 28, 6, 18);
  ctx.fillRect(left + CAR_W - 2, y + CAR_H - 28, 6, 18);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(left, y, CAR_W, CAR_H, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 230, 255, 0.9)';
  if (isPlayer) {
    ctx.fillRect(left + 7, y + 14, CAR_W - 14, 14);
    ctx.fillRect(left + 9, y + CAR_H - 24, CAR_W - 18, 10);
  } else {
    ctx.fillRect(left + 7, y + CAR_H - 28, CAR_W - 14, 14);
    ctx.fillRect(left + 9, y + 12, CAR_W - 18, 10);
  }
  ctx.fillStyle = isPlayer ? '#fff59d' : '#ff1744';
  if (isPlayer) {
    ctx.fillRect(left + 4, y + 2, 8, 5);
    ctx.fillRect(left + CAR_W - 12, y + 2, 8, 5);
  } else {
    ctx.fillRect(left + 4, y + CAR_H - 7, 8, 5);
    ctx.fillRect(left + CAR_W - 12, y + CAR_H - 7, 8, 5);
  }
}

function drawRoad() {
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#424242';
  ctx.fillRect(ROAD_X, 0, ROAD_W, H);
  ctx.fillStyle = '#fff';
  ctx.fillRect(ROAD_X - 4, 0, 4, H);
  ctx.fillRect(ROAD_X + ROAD_W, 0, 4, H);
  ctx.fillStyle = '#ffd54f';
  for (let l = 1; l < LANES; l++) {
    const x = ROAD_X + LANE_W * l - 2;
    for (let y = -60 + lineOffset; y < H; y += 60) {
      ctx.fillRect(x, y, 4, 34);
    }
  }
  trees.forEach(function (t) {
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(t.x - 2, t.y + 8, 4, 10);
    ctx.fillStyle = '#1b5e20';
    ctx.beginPath();
    ctx.arc(t.x, t.y, 11, 0, Math.PI * 2);
    ctx.fill();
  });
}

function spawnEnemy() {
  const lane = Math.floor(Math.random() * LANES);
  const colors = ['#e53935', '#8e24aa', '#fb8c00', '#00acc1', '#7cb342', '#f4511e'];
  enemies.push({
    x: laneCenter(lane),
    y: -CAR_H - 10,
    color: colors[Math.floor(Math.random() * colors.length)],
    v: 0.6 + Math.random() * 1.2
  });
}

function hit(a, b) {
  return Math.abs(a.x - b.x) < CAR_W - 6 && Math.abs(a.y - b.y) < CAR_H - 8;
}

function update() {
  const accel = 1.1;
  if (keys.left) player.vx -= accel;
  if (keys.right) player.vx += accel;
  player.vx *= 0.8;
  player.x += player.vx;
  const minX = ROAD_X + CAR_W / 2 + 2;
  const maxX = ROAD_X + ROAD_W - CAR_W / 2 - 2;
  if (player.x < minX) player.x = minX;
  if (player.x > maxX) player.x = maxX;

  lineOffset = (lineOffset + speed) % 60;
  trees.forEach(function (t) {
    t.y += speed;
    if (t.y > H + 20) {
      t.y = -20;
      t.x = Math.random() < 0.5 ? 12 + Math.random() * 14 : W - 26 - Math.random() * 14;
    }
  });

  spawnTimer++;
  const gap = Math.max(28, 70 - speed * 4);
  if (spawnTimer > gap) {
    spawnTimer = 0;
    spawnEnemy();
    if (Math.random() < 0.25) spawnEnemy();
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.y += speed - e.v + 1.5;
    if (hit(player, e)) {
      gameOver();
      return;
    }
    if (e.y > H + 10) {
      enemies.splice(i, 1);
      score += 10;
      scoreEl.textContent = score;
      if (score % 100 === 0) speed += 0.6;
    }
  }
  speedEl.textContent = Math.round(speed * 25);
}

function gameOver() {
  running = false;
  if (score > best) {
    best = score;
    localStorage.setItem('nasrullahRacingBest', best);
    bestEl.textContent = best;
  }
  overlayTitle.textContent = 'Crash!';
  overlayText.textContent = 'Your score: ' + score;
  startBtn.textContent = 'Play Again';
  overlay.style.display = 'flex';
}

function loop() {
  if (!running) return;
  update();
  if (!running) return;
  drawRoad();
  enemies.forEach(function (e) { drawCar(e.x, e.y, e.color, false); });
  drawCar(player.x, player.y, '#2979ff', true);
  requestAnimationFrame(loop);
}

function start() {
  reset();
  overlay.style.display = 'none';
  running = true;
  loop();
}

startBtn.addEventListener('click', start);

window.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if ((e.key === 'Enter' || e.key === ' ') && !running) start();
});
window.addEventListener('keyup', function (e) {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

function bindHold(id, key) {
  const el = document.getElementById(id);
  const on = function (ev) { ev.preventDefault(); keys[key] = true; };
  const off = function (ev) { ev.preventDefault(); keys[key] = false; };
  el.addEventListener('touchstart', on);
  el.addEventListener('touchend', off);
  el.addEventListener('touchcancel', off);
  el.addEventListener('mousedown', on);
  el.addEventListener('mouseup', off);
  el.addEventListener('mouseleave', off);
}
bindHold('leftBtn', 'left');
bindHold('rightBtn', 'right');

canvas.addEventListener('touchstart', function (ev) {
  ev.preventDefault();
  const r = canvas.getBoundingClientRect();
  const x = ev.touches[0].clientX - r.left;
  if (x < r.width / 2) { keys.left = true; keys.right = false; } else { keys.right = true; keys.left = false; }
});
canvas.addEventListener('touchend', function () { keys.left = false; keys.right = false; });

reset();
drawRoad();
drawCar(player.x, player.y, '#2979ff', true);
