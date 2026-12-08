// Definisi bentuk. Setiap bentuk adalah daftar "jalur"; tiap jalur adalah deretan titik [x, y, z].
// Ubah atau tambah bentuk di file ini. Urutan di SHAPES = jumlah jari (0 sampai 5).

const TAU = Math.PI * 2;
const curve = (steps, fn) => Array.from({ length: steps + 1 }, (_, i) => fn(i / steps));
const loop = (pts) => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);

// --- ikosahedron sebagai dasar bola geodesik dan kristal ---------------------
const PHI = (1 + Math.sqrt(5)) / 2;
const unit = (p) => {
  const l = Math.hypot(...p);
  return p.map((v) => v / l);
};
const ICO = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI],
  [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(unit);
const FACES = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2],
  [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5],
  [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];

function uniqueEdges(triangles) {
  const seen = new Map();
  for (const tri of triangles) {
    for (const [a, b] of loop(tri)) {
      const key = [a, b].map((p) => p.map((v) => v.toFixed(3)).join()).sort().join('|');
      seen.set(key, [a, b]);
    }
  }
  return [...seen.values()];
}

function geodesic() {
  const mid = (a, b) => unit(a.map((v, i) => v + b[i]));
  const tris = FACES.flatMap((f) => {
    const [a, b, c] = f.map((i) => ICO[i]);
    const ab = mid(a, b);
    const bc = mid(b, c);
    const ca = mid(c, a);
    return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]];
  });
  return uniqueEdges(tris);
}

function crystal() {
  const paths = [];
  for (const f of FACES) {
    const base = f.map((i) => ICO[i].map((v) => v * 0.6));
    const tip = unit([0, 1, 2].map((k) => base[0][k] + base[1][k] + base[2][k])).map((v) => v * 1.25);
    for (const p of base) paths.push([p, tip]);
  }
  return [...paths, ...uniqueEdges(FACES.map((f) => f.map((i) => ICO[i].map((v) => v * 0.6))))];
}

function dna() {
  const at = (t, phase, r = 0.55) => [r * Math.cos(t * TAU * 2 + phase), t * 2.4 - 1.2, r * Math.sin(t * TAU * 2 + phase)];
  const paths = [curve(100, (t) => at(t, 0)), curve(100, (t) => at(t, Math.PI))];
  for (let i = 0; i <= 18; i++) paths.push([at(i / 18, 0), at(i / 18, Math.PI)]);
  return paths;
}

function knot() {
  const at = (t, off) => {
    const a = t * TAU;
    const r = 0.72 + (0.3 + off) * Math.cos(3 * a);
    return [r * Math.cos(2 * a), r * Math.sin(2 * a), (0.4 + off) * Math.sin(3 * a)];
  };
  const paths = [curve(150, (t) => at(t, 0)), curve(150, (t) => at(t, 0.14))];
  for (let i = 0; i < 36; i++) paths.push([at(i / 36, 0), at(i / 36, 0.14)]);
  return paths;
}

// Hiperkubus 4D yang berputar, lalu diproyeksikan ke 3D. `time` dalam detik.
function tesseract(time) {
  const c = Math.cos(time * 0.8);
  const s = Math.sin(time * 0.8);
  const pts = Array.from({ length: 16 }, (_, i) => {
    let [x, y, z, w] = [0, 1, 2, 3].map((bit) => (i >> bit) & 1 ? 1 : -1);
    [x, w] = [x * c - w * s, x * s + w * c];
    [y, z] = [y * c - z * s, y * s + z * c];
    const k = 1.55 / (3 - w);
    return [x * k, y * k, z * k];
  });
  const paths = [];
  for (let i = 0; i < 16; i++) for (let bit = 0; bit < 4; bit++) if (!(i & (1 << bit))) paths.push([pts[i], pts[i | (1 << bit)]]);
  return paths;
}

function heart() {
  const at = (t, k, z) => {
    const a = t * TAU;
    const x = 16 * Math.sin(a) ** 3;
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    return [(x / 16) * k, ((y + 2.5) / 16) * k, z];
  };
  const paths = [
    curve(80, (t) => at(t, 1.1, 0)),
    curve(80, (t) => at(t, 0.8, 0.3)),
    curve(80, (t) => at(t, 0.8, -0.3)),
  ];
  for (let i = 0; i < 12; i++) paths.push([at(i / 12, 0.8, 0.3), at(i / 12, 1.1, 0), at(i / 12, 0.8, -0.3)]);
  return paths;
}

export const SHAPES = [
  { name: 'bola geodesik', color: 0xc8d8ff, paths: geodesic() },
  { name: 'heliks DNA', color: 0x7df9ff, paths: dna() },
  { name: 'hati', color: 0xff5c8a, paths: heart() },
  { name: 'simpul torus', color: 0xffe66d, paths: knot() },
  { name: 'tesseract 4D', color: 0x7dffb2, paths: tesseract(0), animate: tesseract },
  { name: 'kristal bintang', color: 0xffa05a, paths: crystal() },
];

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Mengubah jalur menjadi tepat `count` segmen (6 angka per segmen), agar semua bentuk bisa saling morf. */
export function toSegments(paths, count) {
  const lengths = paths.map((p) => p.slice(1).reduce((s, q, i) => s + dist(p[i], q), 0));
  // Setiap jalur minimal punya satu segmen per ruas; sisanya dibagi sesuai panjang.
  const alloc = paths.map((p) => p.length - 1);
  let left = count - alloc.reduce((a, b) => a + b, 0);
  if (left < 0) throw new Error('Segmen tidak cukup untuk bentuk ini');
  while (left-- > 0) {
    let best = 0;
    for (let i = 1; i < paths.length; i++) if (lengths[i] / alloc[i] > lengths[best] / alloc[best]) best = i;
    alloc[best]++;
  }
  const out = new Float32Array(count * 6);
  let o = 0;
  paths.forEach((p, i) => {
    // Bagi segmen ke tiap ruas tanpa menghilangkan titik sudut.
    const rl = p.slice(1).map((q, j) => dist(p[j], q));
    const parts = rl.map(() => 1);
    for (let extra = alloc[i] - rl.length; extra > 0; extra--) {
      let best = 0;
      for (let j = 1; j < rl.length; j++) if (rl[j] / parts[j] > rl[best] / parts[best]) best = j;
      parts[best]++;
    }
    parts.forEach((n, j) => {
      for (let s = 0; s < n; s++) {
        for (const t of [s / n, (s + 1) / n]) {
          for (let k = 0; k < 3; k++) out[o++] = p[j][k] + (p[j + 1][k] - p[j][k]) * t;
        }
      }
    });
  });
  return out;
}
