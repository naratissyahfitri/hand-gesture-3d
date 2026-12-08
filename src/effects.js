// Efek 2D di atas video: partikel ujung jari dan ledakan saat ganti bentuk.
const TIPS = [4, 8, 12, 16, 20];
const MAX_PARTICLES = 700;

export function createEffects(canvas) {
  const ctx = canvas.getContext('2d');
  const particles = [];
  const waves = [];
  let W = 0;
  let H = 0;
  let prevTips = [];

  function resize(w, h) {
    W = w;
    H = h;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, vx, vy, color, life) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    particles.push({ x, y, vx, vy, color, life, max: life });
  }

  function burst(x, y, color) {
    waves.push({ x, y, color, age: 0 });
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 120 + Math.random() * 480;
      spawn(x, y, Math.cos(a) * v, Math.sin(a) * v, color, 0.5 + Math.random() * 0.6);
    }
  }

  function line(points, color, width, alpha) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }

  function arc(x, y, r, from, len, color, width, alpha) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, r, from, from + len);
    ctx.stroke();
  }

  function draw({ hands, color, dt }) {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Percikan dari ujung jari; makin cepat gerakannya makin banyak.
    const tips = hands.map((pts) => TIPS.map((i) => pts[i]));
    tips.forEach((hand, h) => {
      hand.forEach((p, i) => {
        const q = prevTips[h]?.[i];
        if (!q) return;
        const speed = Math.hypot(p.x - q.x, p.y - q.y) / Math.max(dt, 1e-3);
        if (speed > 80 && Math.random() < speed / 700) {
          spawn(p.x, p.y, (Math.random() - 0.5) * 90, (Math.random() - 0.5) * 90, color, 0.7);
        }
      });
    });
    prevTips = tips;

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.exp(-2.5 * dt);
      p.vy = p.vy * Math.exp(-2.5 * dt) + 160 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      line([[p.x, p.y], [p.x - p.vx * 0.03, p.y - p.vy * 0.03]], p.color, 2.5, p.life / p.max);
    }

    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      w.age += dt;
      if (w.age > 0.7) waves.splice(i, 1);
      else arc(w.x, w.y, 30 + w.age * 420, 0, Math.PI * 2, w.color, 3, 1 - w.age / 0.7);
    }

    ctx.restore();
  }

  return { resize, draw, burst };
}
