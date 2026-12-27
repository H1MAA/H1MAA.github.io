// Reads the FreeZe repo's freeze-registration.json export (format v1) and projects it for a flat SVG.
export type Vec3 = [number, number, number];
export type Mat4 = number[]; // 16 numbers, row-major, metres

export interface RegistrationExport {
  version: 1;
  source: { repo: string; commit: string; scene: string; object: string; exportedAt: string };
  model: Vec3[];
  scene: Vec3[];
  matches: [number, number][];
  ransac: { T: Mat4; inliers: number }[];
  icp: Mat4[];
  final: Mat4;
}

const LIMITS = { model: 400, scene: 600, matches: 150, ransac: 12, icp: 30 } as const;

/** Light validation of the export: shape and size limits. Throws on anything unexpected. */
export function parseRegistration(json: unknown): RegistrationExport {
  const d = json as RegistrationExport;
  if (!d || d.version !== 1) throw new Error('registration: version must be 1');
  if (!d.source?.repo || !d.source?.commit) throw new Error('registration: source.repo and source.commit are required');
  for (const [k, max] of Object.entries(LIMITS)) {
    const v = (d as unknown as Record<string, unknown[]>)[k];
    if (!Array.isArray(v) || v.length > max) throw new Error(`registration: ${k} must be an array of at most ${max}`);
  }
  if (!Array.isArray(d.final) || d.final.length !== 16) throw new Error('registration: final must have 16 numbers');
  return d;
}

/** Applies a row-major 4x4 rigid transform to a point. */
export function applyTransform(T: Mat4, p: Vec3): Vec3 {
  return [
    T[0] * p[0] + T[1] * p[1] + T[2] * p[2] + T[3],
    T[4] * p[0] + T[5] * p[1] + T[6] * p[2] + T[7],
    T[8] * p[0] + T[9] * p[1] + T[10] * p[2] + T[11],
  ];
}

/** Rotates camera-frame points by pitch (about x) then yaw (about y), around a centre. Orthographic: drops depth. */
export function viewPoint(p: Vec3, centre: Vec3, yaw: number, pitch: number): [number, number] {
  const x = p[0] - centre[0], y = p[1] - centre[1], z = p[2] - centre[2];
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const y1 = y * cp - z * sp, z1 = y * sp + z * cp;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x2 = x * cy + z1 * sy;
  return [x2, y1];
}

/** Scales 2D points into a w x h box with padding, keeping aspect. Returns a mapper. */
export function fitBox(pts: [number, number][], w: number, h: number, pad: number) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = Math.min((w - 2 * pad) / (maxX - minX || 1), (h - 2 * pad) / (maxY - minY || 1));
  const ox = (w - s * (maxX - minX)) / 2 - s * minX, oy = (h - s * (maxY - minY)) / 2 - s * minY;
  return (p: [number, number]): [number, number] => [ox + s * p[0], oy + s * p[1]];
}

/* ---------- Animation timeline (used by the live figure's player) ---------- */

export type Stage = 'points' | 'matches' | 'ransac' | 'icp' | 'final';

/** Fractions of the total duration where each stage ends. */
export const STAGE_ENDS: Record<Stage, number> = { points: 0.1, matches: 0.3, ransac: 0.6, icp: 0.88, final: 1 };

export interface Frame {
  stage: Stage;
  /** Transform applied to the model points in this frame. */
  T: Mat4;
  /** 0..1 opacity of the model points, the match lines and the pose axes. */
  modelAlpha: number;
  matchAlpha: number;
  axes: number;
  /** Which rejected RANSAC hypothesis is showing, if any. */
  hypothesis?: number;
}

/** Where the model starts: the run's first RANSAC hypothesis if it has one (a real, rejected guess);
 * otherwise the final orientation moved to one side of the scene by 1.6x the model's size. */
export function startTransform(d: RegistrationExport): Mat4 {
  if (d.ransac.length > 0) return [...d.ransac[0].T];
  const ext = Math.max(...[0, 1, 2].map((i) => Math.max(...d.model.map((p) => p[i])) - Math.min(...d.model.map((p) => p[i]))));
  const T = [...d.final];
  T[3] -= ext * 1.6;
  return T;
}

/** The frame to draw at time t (ms) of an animation lasting `duration` ms. Pure: no DOM. */
export function frameAt(d: RegistrationExport, t: number, duration = 3500, T0 = startTransform(d)): Frame {
  const f = Math.min(Math.max(t / duration, 0), 1);
  const span = (a: number, b: number) => (f - a) / (b - a);
  if (f < STAGE_ENDS.points) return { stage: 'points', T: T0, modelAlpha: span(0, STAGE_ENDS.points), matchAlpha: 0, axes: 0 };
  if (f < STAGE_ENDS.matches) return { stage: 'matches', T: T0, modelAlpha: 1, matchAlpha: span(STAGE_ENDS.points, STAGE_ENDS.matches), axes: 0 };
  if (f < STAGE_ENDS.ransac) {
    const n = d.ransac.length;
    if (n === 0) return { stage: 'ransac', T: T0, modelAlpha: 1, matchAlpha: 1, axes: 0 };
    const i = Math.min(n - 1, Math.floor(span(STAGE_ENDS.matches, STAGE_ENDS.ransac) * n));
    return { stage: 'ransac', T: d.ransac[i].T, modelAlpha: 0.55, matchAlpha: 0.25, axes: 0, hypothesis: i };
  }
  if (f < STAGE_ENDS.icp) {
    const steps = d.icp.length ? d.icp : [d.final];
    const i = Math.min(steps.length - 1, Math.floor(span(STAGE_ENDS.ransac, STAGE_ENDS.icp) * steps.length));
    return { stage: 'icp', T: steps[i], modelAlpha: 1, matchAlpha: 0, axes: 0 };
  }
  return { stage: 'final', T: d.final, modelAlpha: 1, matchAlpha: 0, axes: f >= 1 ? 1 : span(STAGE_ENDS.icp, 1) };
}
