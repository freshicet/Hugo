(() => {
  const box = document.querySelector('.scanner');
  const canvas = box && box.querySelector('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const status = box.querySelector('[aria-live]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, nodes = [], pointer = null, pulse = null, visible = true, frame = 0;

  const color = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    const r = devicePixelRatio || 1;
    canvas.width = w * r; canvas.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    nodes = Array.from({ length: Math.round(w / 14) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, lit: 0
    }));
    draw();
  }

  function line(a, b, stroke, alpha) {
    ctx.globalAlpha = alpha; ctx.strokeStyle = stroke;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }

  function draw() {
    const accent = color('--accent'), muted = color('--muted');
    ctx.clearRect(0, 0, w, h);
    nodes.forEach((n, i) => {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y);
        if (d < 70) line(n, nodes[j], muted, (1 - d / 70) * .35);
      }
      if (pointer) {
        const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (d < 140) line(n, pointer, accent, 1 - d / 140);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = n.lit > 0 ? accent : muted;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.lit > 0 ? 4 : 2, 0, 7); ctx.fill();
    });
    if (pulse) {
      ctx.globalAlpha = Math.max(0, 1 - pulse.r / pulse.max); ctx.strokeStyle = accent;
      ctx.beginPath(); ctx.arc(pulse.x, pulse.y, pulse.r, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function step() {
    frame = 0;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy; n.lit--;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    if (pulse) {
      pulse.r += 6;
      for (const n of nodes) {
        if (!pulse.seen.has(n) && Math.hypot(n.x - pulse.x, n.y - pulse.y) < pulse.r) {
          pulse.seen.add(n); n.lit = 60;
        }
      }
      status.textContent = 'Hosts found: ' + pulse.seen.size;
      if (pulse.r > pulse.max) pulse = null;
    }
    draw();
    run();
  }

  function run() { if (!still && visible && !frame) frame = requestAnimationFrame(step); }

  const at = e => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  canvas.addEventListener('pointermove', e => { pointer = at(e); if (still) draw(); });
  canvas.addEventListener('pointerleave', () => { pointer = null; if (still) draw(); });
  canvas.addEventListener('pointerdown', e => {
    pointer = at(e);
    if (still) { status.textContent = 'Hosts found: ' + nodes.length; draw(); return; }
    pulse = { ...pointer, r: 0, max: Math.hypot(w, h), seen: new Set() };
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(canvas);
  new ResizeObserver(() => { if (canvas.clientWidth !== w) resize(); }).observe(canvas);
  resize(); run();
})();
