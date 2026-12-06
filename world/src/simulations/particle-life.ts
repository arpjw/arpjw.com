import { rng } from '../engine/time';

/**
 * "The Machine": a small artificial ecology. Particles of a few kinds
 * attract or repel each other according to a matrix seeded by the date,
 * producing cells, chains and orbiting colonies. Space wraps at the edges.
 */
export class ParticleLife {
  readonly n: number;
  readonly kinds: number;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  k: Uint8Array;
  matrix: number[][];
  steps = 0;

  constructor(seed: number, n = 420, kinds = 4) {
    const r = rng(seed);
    this.n = n;
    this.kinds = kinds;
    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.k = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      this.x[i] = r();
      this.y[i] = r();
      this.k[i] = Math.floor(r() * kinds);
    }
    this.matrix = Array.from({ length: kinds }, () => Array.from({ length: kinds }, () => r() * 2 - 1));
  }

  step(dt = 0.016, rMax = 0.09, friction = 0.04): void {
    const { n, x, y, vx, vy, k, matrix } = this;
    const beta = 0.3;
    const force = (r: number, a: number) =>
      r < beta ? r / beta - 1 : r < 1 ? a * (1 - Math.abs(2 * r - 1 - beta) / (1 - beta)) : 0;
    const damp = Math.pow(friction, dt);
    for (let i = 0; i < n; i++) {
      let fx = 0;
      let fy = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        let dx = x[j] - x[i];
        let dy = y[j] - y[i];
        if (dx > 0.5) dx -= 1;
        else if (dx < -0.5) dx += 1;
        if (dy > 0.5) dy -= 1;
        else if (dy < -0.5) dy += 1;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < rMax) {
          const f = force(d / rMax, matrix[k[i]][k[j]]);
          fx += (dx / d) * f;
          fy += (dy / d) * f;
        }
      }
      vx[i] = vx[i] * damp + fx * rMax * 10 * dt;
      vy[i] = vy[i] * damp + fy * rMax * 10 * dt;
    }
    for (let i = 0; i < n; i++) {
      x[i] = (x[i] + vx[i] * dt + 1) % 1;
      y[i] = (y[i] + vy[i] * dt + 1) % 1;
    }
    this.steps++;
  }

  /** Mean speed — used by tests to check the system is alive and bounded. */
  energy(): number {
    let e = 0;
    for (let i = 0; i < this.n; i++) e += Math.hypot(this.vx[i], this.vy[i]);
    return e / this.n;
  }
}
