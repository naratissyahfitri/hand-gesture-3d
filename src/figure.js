import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

import { SHAPES, toSegments } from './shapes.js';

const SEGMENTS = 600;
const GHOSTS = 10;
const GHOST_STEP = 0.4; // frames of history between neighbouring ghosts (sub-frame, so the trail is dense)
const MORPH_K = 240; // per-vertex spring: underdamped, so the outline wobbles into the new shape
const MORPH_C = 15;

const COLORS = SHAPES.map((s) => new THREE.Color(s.color));
const TARGETS = SHAPES.map((s) => toSegments(s.paths, SEGMENTS));

function lineMaterial() {
  // MAX blending: overlapping segment caps and ghosts never add up into bright beads.
  return new LineMaterial({
    linewidth: 2.4,
    transparent: true,
    depthTest: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.MaxEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });
}

/** Wireframe figure that morphs between SHAPES, plus trailing ghost copies for motion blur. */
export function createFigure(scene) {
  let sides = 0;
  let tgt = TARGETS[0];
  const cur = Float32Array.from(tgt);
  const vel = new Float32Array(cur.length);

  const geometry = new LineSegmentsGeometry();
  geometry.setPositions(Float32Array.from(tgt));
  const buffer = geometry.attributes.instanceStart.data;

  const layers = [];
  for (let i = 0; i <= GHOSTS; i++) {
    const mesh = new LineSegments2(geometry, lineMaterial());
    mesh.frustumCulled = false;
    mesh.renderOrder = GHOSTS - i;
    scene.add(mesh);
    layers.push(mesh);
  }

  const color = COLORS[0].clone();

  // Dua cincin orbit (giroskop) yang mengelilingi bentuk.
  const orbits = [1.55, 1.8].map((r) => {
    const pts = [];
    for (let i = 0; i < 90; i++) {
      if (i % 15 > 11) continue; // celah agar terlihat berputar
      for (const j of [i, i + 1]) pts.push(r * Math.cos((j / 90) * Math.PI * 2), r * Math.sin((j / 90) * Math.PI * 2), 0);
    }
    const g = new LineSegmentsGeometry();
    g.setPositions(pts);
    const mesh = new LineSegments2(g, lineMaterial());
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });
  let time = 0;

  function setSides(n) {
    sides = n;
    tgt = TARGETS[n];
  }

  function update(dt) {
    time += dt;
    if (SHAPES[sides].animate) tgt = toSegments(SHAPES[sides].animate(time), SEGMENTS);
    for (let i = 0; i < cur.length; i++) {
      vel[i] += (MORPH_K * (tgt[i] - cur[i]) - MORPH_C * vel[i]) * dt;
      cur[i] += vel[i] * dt;
    }
    buffer.array.set(cur);
    buffer.needsUpdate = true;
    color.lerp(COLORS[sides], 1 - Math.exp(-8 * dt));
  }

  /**
   * poses[0] is the current pose, poses[1..] are previous frames.
   * `motion` (0..1) controls how visible the trailing ghosts are.
   */
  function place(poses, visibility, motion) {
    orbits.forEach((mesh, i) => {
      mesh.position.set(poses[0].x, poses[0].y, 0);
      mesh.scale.setScalar(poses[0].r);
      mesh.rotation.set(time * (0.9 + i * 0.4) + i * 1.8, time * (0.5 - i * 1.1), 0);
      mesh.visible = visibility > 0.01;
      mesh.material.color.copy(color).multiplyScalar(visibility * 0.45);
      mesh.material.opacity = visibility * 0.45;
    });
    layers.forEach((mesh, i) => {
      const f = Math.min(i * GHOST_STEP, poses.length - 1);
      const a0 = poses[Math.floor(f)];
      const a1 = poses[Math.ceil(f)];
      const k = f - Math.floor(f);
      mesh.position.set(a0.x + (a1.x - a0.x) * k, a0.y + (a1.y - a0.y) * k, 0);
      mesh.quaternion.slerpQuaternions(a0.q, a1.q, k);
      mesh.scale.setScalar(a0.r + (a1.r - a0.r) * k);
      const a = i === 0 ? visibility : visibility * motion * 0.55 * (1 - i / (GHOSTS + 1));
      mesh.visible = a > 0.01;
      // Premultiplied output: the canvas is transparent over the video.
      mesh.material.color.copy(color).multiplyScalar(a);
      mesh.material.opacity = a;
    });
  }

  function resize(w, h) {
    for (const mesh of [...layers, ...orbits]) mesh.material.resolution.set(w, h);
  }

  return { setSides, update, place, resize, color, ghosts: GHOSTS };
}
