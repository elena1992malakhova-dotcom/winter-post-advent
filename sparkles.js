(() => {
  const canvas = document.getElementById('sparkles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, ratio = 1, stars = [], frameId = 0;

  const random = (min, max) => min + Math.random() * (max - min);
  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(42, Math.max(12, Math.round(width * height / 49000)));
    stars = Array.from({ length: count }, () => ({
      x: random(15, width - 15), y: random(15, height - 15),
      size: random(2.5, 6), phase: random(0, Math.PI * 2),
      speed: random(.0007, .0017), gold: Math.random() > .35
    }));
    draw(0);
  }
  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const shine = reduced.matches ? .33 : Math.max(0, Math.sin(time * star.speed + star.phase));
      const alpha = .12 + shine * .53;
      const r = star.size * (.75 + shine * .32);
      ctx.save();
      ctx.translate(star.x, star.y);
      ctx.strokeStyle = star.gold ? `rgba(173,125,65,${alpha})` : `rgba(255,255,255,${alpha})`;
      ctx.fillStyle = star.gold ? `rgba(219,180,111,${alpha})` : `rgba(255,255,255,${alpha})`;
      ctx.lineWidth = 1.15;
      ctx.shadowColor = star.gold ? 'rgba(204,157,83,.52)' : 'rgba(255,255,255,.7)';
      ctx.shadowBlur = 7 * shine;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.9); ctx.lineTo(0, r * 1.9);
      ctx.moveTo(-r * 1.9, 0); ctx.lineTo(r * 1.9, 0);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, Math.max(1, r * .33), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  function animate(time) {
    if (reduced.matches || document.hidden) { frameId = 0; return; }
    draw(time);
    frameId = requestAnimationFrame(animate);
  }
  function resume() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    if (reduced.matches) draw(0);
    else if (!document.hidden) frameId = requestAnimationFrame(animate);
  }
  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', resume);
  reduced.addEventListener('change', resume);
  resize(); resume();
})();
