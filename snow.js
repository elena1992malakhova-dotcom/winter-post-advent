(() => {
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: -1000, y: -1000, active: false };
  let w = 0, h = 0, ratio = 1, flakes = [], last = 0;
  const random = (a, b) => a + Math.random() * (b - a);

  function flake(above = false) {
    return {
      x: random(0, w), y: above ? random(-h, 0) : random(0, h),
      size: random(1.7, 5), speed: random(.28, 1.05), drift: random(-.22, .22),
      sway: random(0, Math.PI * 2), alpha: random(.35, .76)
    };
  }
  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(95, Math.max(28, Math.round(w * h / 16000)));
    flakes = Array.from({ length: count }, () => flake());
    if (reduceMotion.matches) draw(false);
  }
  function draw(move) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (move) {
        f.sway += .009;
        f.x += f.drift + Math.sin(f.sway) * .17;
        f.y += f.speed;
        if (pointer.active) {
          const dx = f.x - pointer.x, dy = f.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 15000 && d2 > 1) {
            const push = (1 - d2 / 15000) * 2.4;
            f.x += dx / Math.sqrt(d2) * push;
            f.y += dy / Math.sqrt(d2) * push;
          }
        }
        if (f.y > h + 8 || f.x < -25 || f.x > w + 25) flakes[i] = flake(true);
      }
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
      ctx.shadowColor = 'rgba(96,133,151,.22)'; ctx.shadowBlur = 4;
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
  function frame(t) {
    if (reduceMotion.matches) return;
    if (t - last > 32) { draw(true); last = t; }
    requestAnimationFrame(frame);
  }
  function burst(x, y) {
    if (reduceMotion.matches) return;
    for (let i = 0; i < 13; i++) {
      const f = flakes[Math.floor(Math.random() * flakes.length)];
      f.x = x + random(-28, 28); f.y = y + random(-28, 28);
      f.drift = random(-1.5, 1.5); f.speed = random(.5, 2);
    }
  }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
  }, { passive: true });
  window.addEventListener('pointerout', e => {
    if (!e.relatedTarget) pointer.active = false;
  }, { passive: true });
  window.addEventListener('pointerdown', e => burst(e.clientX, e.clientY), { passive: true });
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) draw(false);
    else requestAnimationFrame(frame);
  });
  resize();
  if (!reduceMotion.matches) requestAnimationFrame(frame);
})();
