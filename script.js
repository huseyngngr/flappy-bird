(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;

  const gravity = 0.5;
  const flapVelocity = -7.5;
  const pipeGap = 150;
  const pipeWidth = 60;
  const pipeInterval = 1400; // ms
  const pipeSpeed = 2.5;

  let birdY = HEIGHT / 2;
  let birdX = 80;
  let birdVy = 0;
  let pipes = [];
  let lastPipeAt = 0;
  let score = 0;
  let best = Number(localStorage.getItem('best') || 0);
  let gameOver = false;
  let started = false;

  const overlay = document.getElementById('overlay');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  bestEl.textContent = `En iyi: ${best}`;

  function resetGame() {
    birdY = HEIGHT / 2;
    birdX = 80;
    birdVy = 0;
    pipes = [];
    lastPipeAt = 0;
    score = 0;
    gameOver = false;
    started = false;
    overlay.style.display = '';
    scoreEl.textContent = '0';
  }

  function spawnPipe() {
    const minTop = 60;
    const maxTop = HEIGHT - pipeGap - 120;
    const topHeight = Math.max(minTop, Math.floor(Math.random() * maxTop));
    pipes.push({ x: WIDTH + 10, top: topHeight });
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function flap() {
    if (!started) {
      started = true;
      overlay.style.display = 'none';
      lastPipeAt = performance.now();
    }
    if (gameOver) {
      resetGame();
      return;
    }
    birdVy = flapVelocity;
  }

  function drawBackground() {
    // Sky gradient is via CSS background; draw some distant clouds/hills
    ctx.fillStyle = '#8be0f7';
    ctx.fillRect(0, HEIGHT - 140, WIDTH, 140);
    ctx.fillStyle = '#7cc576';
    ctx.fillRect(0, HEIGHT - 110, WIDTH, 30);
    ctx.fillStyle = '#6ab04c';
    ctx.fillRect(0, HEIGHT - 82, WIDTH, 24);
  }

  function drawBird() {
    const r = 12;
    ctx.save();
    ctx.translate(birdX, birdY);
    ctx.rotate(Math.min(Math.max(birdVy / 12, -0.6), 0.8));
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(4, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(5, -4, 2, 0, Math.PI * 2);
    ctx.fill();
    // beak
    ctx.fillStyle = '#f77f00';
    ctx.beginPath();
    ctx.moveTo(10, 2);
    ctx.lineTo(20, 6);
    ctx.lineTo(10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPipes() {
    ctx.fillStyle = '#2ec4b6';
    pipes.forEach(p => {
      const topH = p.top;
      const bottomY = p.top + pipeGap;
      // top pipe
      ctx.fillRect(p.x, 0, pipeWidth, topH);
      // bottom pipe
      ctx.fillRect(p.x, bottomY, pipeWidth, HEIGHT - bottomY);
      // pipe lips
      ctx.fillStyle = '#28a89b';
      ctx.fillRect(p.x - 4, topH - 12, pipeWidth + 8, 12);
      ctx.fillRect(p.x - 4, bottomY, pipeWidth + 8, 12);
      ctx.fillStyle = '#2ec4b6';
    });
  }

  function update(dt, now) {
    if (!started || gameOver) return;
    birdVy += gravity;
    birdY += birdVy;

    // spawn pipes
    if (now - lastPipeAt > pipeInterval) {
      spawnPipe();
      lastPipeAt = now;
    }

    // move pipes
    pipes.forEach(p => p.x -= pipeSpeed);
    // remove offscreen pipes
    if (pipes.length && pipes[0].x + pipeWidth < 0) {
      pipes.shift();
      score += 1;
      scoreEl.textContent = String(score);
      if (score > best) {
        best = score;
        localStorage.setItem('best', String(best));
        bestEl.textContent = `En iyi: ${best}`;
      }
    }

    // collision
    const birdSize = 20;
    const bx = birdX - birdSize / 2;
    const by = birdY - birdSize / 2;

    // ground or ceiling
    if (birdY + birdSize / 2 >= HEIGHT - 28 || birdY - birdSize / 2 <= 0) {
      gameOver = true;
      overlay.style.display = '';
      overlay.querySelector('h1').textContent = 'Game Over';
      overlay.querySelector('p').textContent = 'Yeniden başlat: dokun / tıkla / boşluk';
      return;
    }

    for (const p of pipes) {
      // top pipe
      if (rectsOverlap(bx, by, birdSize, birdSize, p.x, 0, pipeWidth, p.top)) {
        gameOver = true; break;
      }
      // bottom pipe
      const bottomY = p.top + pipeGap;
      if (rectsOverlap(bx, by, birdSize, birdSize, p.x, bottomY, pipeWidth, HEIGHT - bottomY)) {
        gameOver = true; break;
      }
    }

    if (gameOver) {
      overlay.style.display = '';
      overlay.querySelector('h1').textContent = 'Game Over';
      overlay.querySelector('p').textContent = 'Yeniden başlat: dokun / tıkla / boşluk';
    }
  }

  function render() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBackground();
    drawPipes();
    drawBird();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(32, now - last);
    last = now;
    update(dt, now);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Inputs
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      flap();
    }
  });
  window.addEventListener('mousedown', flap);
  window.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); }, { passive: false });

  // Resize handling: keep canvas crisp but responsive via CSS only
  // No devicePixelRatio scaling to keep it simple for GitHub Pages
})();

