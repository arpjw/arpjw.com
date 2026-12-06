/**
 * Strange attractors rendered as density fields. Each frame iterates the
 * map many times, accumulates hits in a buffer and tone-maps it.
 */
export type MapKind = 'clifford' | 'dejong';

export interface AttractorParams {
  a: number;
  b: number;
  c: number;
  d: number;
}

export function step(kind: MapKind, p: AttractorParams, x: number, y: number): [number, number] {
  if (kind === 'clifford') {
    return [Math.sin(p.a * y) + p.c * Math.cos(p.a * x), Math.sin(p.b * x) + p.d * Math.cos(p.b * y)];
  }
  return [Math.sin(p.a * y) - Math.cos(p.b * x), Math.sin(p.c * x) - Math.cos(p.d * y)];
}

/** Parameters drift slowly along a closed loop so the picture is never the same twice in an hour. */
export function paramsAt(kind: MapKind, phase: number): AttractorParams {
  const s = Math.sin(phase);
  const c = Math.cos(phase * 0.7);
  return kind === 'clifford'
    ? { a: -1.4 + 0.25 * s, b: 1.6 + 0.2 * c, c: 1.0 + 0.15 * Math.sin(phase * 1.3), d: 0.7 + 0.2 * c }
    : { a: 1.4 + 0.3 * s, b: -2.3 + 0.2 * c, c: 2.4 + 0.2 * Math.cos(phase), d: -2.1 + 0.25 * s };
}

export class DensityField {
  hits: Float32Array;
  max = 1;
  x = 0.1;
  y = 0.1;
  constructor(
    public w: number,
    public h: number,
  ) {
    this.hits = new Float32Array(w * h);
  }

  decay(f: number): void {
    const hits = this.hits;
    for (let i = 0; i < hits.length; i++) hits[i] *= f;
    this.max *= f;
  }

  iterate(kind: MapKind, p: AttractorParams, n: number, extent = 2.6): void {
    const { w, h, hits } = this;
    let { x, y } = this;
    const sx = w / (2 * extent);
    const sy = h / (2 * extent);
    const s = Math.min(sx, sy);
    for (let i = 0; i < n; i++) {
      [x, y] = step(kind, p, x, y);
      const px = Math.floor(w / 2 + x * s);
      const py = Math.floor(h / 2 + y * s);
      if (px >= 0 && py >= 0 && px < w && py < h) {
        const k = py * w + px;
        const v = ++hits[k];
        if (v > this.max) this.max = v;
      }
    }
    this.x = x;
    this.y = y;
  }

  paint(img: ImageData, tint: [number, number, number]): void {
    const d = img.data;
    const lm = Math.log(1 + this.max);
    for (let i = 0; i < this.hits.length; i++) {
      const v = this.hits[i] > 0 ? Math.pow(Math.log(1 + this.hits[i]) / lm, 0.6) : 0;
      d[i * 4] = tint[0] * v;
      d[i * 4 + 1] = tint[1] * v;
      d[i * 4 + 2] = tint[2] * v;
      d[i * 4 + 3] = 255;
    }
  }
}

/** Lorenz system integrated with RK4. */
export function lorenz(
  s: [number, number, number],
  dt: number,
  sigma = 10,
  rho = 28,
  beta = 8 / 3,
): [number, number, number] {
  const f = ([x, y, z]: [number, number, number]): [number, number, number] => [
    sigma * (y - x),
    x * (rho - z) - y,
    x * y - beta * z,
  ];
  const add = (a: number[], b: number[], k: number): [number, number, number] => [
    a[0] + b[0] * k,
    a[1] + b[1] * k,
    a[2] + b[2] * k,
  ];
  const k1 = f(s);
  const k2 = f(add(s, k1, dt / 2));
  const k3 = f(add(s, k2, dt / 2));
  const k4 = f(add(s, k3, dt));
  return [
    s[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    s[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    s[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
  ];
}
