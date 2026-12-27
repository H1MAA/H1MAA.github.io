// Plays a FreeZe registration on a canvas: points appear, matches fade in, rejected RANSAC
// hypotheses flicker, ICP settles, then the pose axes land. Plays once when first seen; Replay
// restarts it; dragging turns the view. With reduced motion it waits for Replay.
import {
  applyTransform, fitBox, frameAt, parseRegistration, startTransform, viewPoint,
  type Frame, type RegistrationExport, type Vec3,
} from '../lib/registration';

const DURATION = 3500;

interface Colours { scene: string; model: string; match: string; x: string; y: string; z: string; bg: string; }

function colours(el: Element): Colours {
  const cs = getComputedStyle(el);
  const v = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
  return {
    scene: v('--muted', '#58606A'), model: v('--accent', '#2C52A0'), match: v('--accent', '#2C52A0'),
    x: v('--axis-x', '#B3412E'), y: v('--axis-y', '#3B7A47'), z: v('--axis-z', '#2C52A0'), bg: v('--ground', '#F4F6F8'),
  };
}

function setup(fig: HTMLElement) {
  const dataEl = fig.querySelector<HTMLScriptElement>('script[type="application/json"]');
  const canvas = fig.querySelector<HTMLCanvasElement>('canvas');
  const still = fig.querySelector<SVGElement>('svg.registration');
  const replay = fig.querySelector<HTMLButtonElement>('[data-replay]');
  if (!dataEl || !canvas || !still || !replay) return;
  const d: RegistrationExport = parseRegistration(JSON.parse(dataEl.textContent ?? 'null'));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const T0 = startTransform(d);
  const centre = (() => {
    const pts = d.model.map((p) => applyTransform(d.final, p));
    return pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]) as Vec3;
  })();
  const ext = Math.max(...[0, 1, 2].map((i) => Math.max(...d.model.map((p) => p[i])) - Math.min(...d.model.map((p) => p[i]))));
  let yaw = 0.35, pitch = -0.45;
  let fit = (p: [number, number]) => p;
  let w = 0, h = 0;
  let col = colours(fig);

  function refit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas!.getBoundingClientRect();
    w = rect.width; h = rect.height;
    canvas!.width = Math.round(w * dpr); canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const v = (p: Vec3) => viewPoint(p, centre, yaw, pitch);
    // Fit the scene and the final pose; rejected guesses may run off the edge, which reads as a bad guess.
    const all = [...d.scene.map(v), ...d.model.map((p) => v(applyTransform(d.final, p)))];
    fit = fitBox(all, w, h, 18);
  }

  function draw(fr: Frame) {
    const v = (p: Vec3) => fit(viewPoint(p, centre, yaw, pitch));
    ctx!.clearRect(0, 0, w, h);
    ctx!.globalAlpha = 0.8; ctx!.fillStyle = col.scene;
    for (const p of d.scene) { const [x, y] = v(p); ctx!.fillRect(x - 1.1, y - 1.1, 2.2, 2.2); }
    const placed = d.model.map((p) => applyTransform(fr.T, p));
    if (fr.matchAlpha > 0) {
      ctx!.globalAlpha = 0.35 * fr.matchAlpha; ctx!.strokeStyle = col.match; ctx!.lineWidth = 0.8;
      ctx!.beginPath();
      for (const [mi, si] of d.matches) {
        if (!placed[mi] || !d.scene[si]) continue;
        const [x1, y1] = v(placed[mi]); const [x2, y2] = v(d.scene[si]);
        ctx!.moveTo(x1, y1); ctx!.lineTo(x2, y2);
      }
      ctx!.stroke();
    }
    ctx!.globalAlpha = fr.modelAlpha; ctx!.fillStyle = col.model;
    for (const p of placed) { const [x, y] = v(p); ctx!.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
    if (fr.axes > 0) {
      const o: Vec3 = [d.final[3], d.final[7], d.final[11]];
      const [ox, oy] = v(o);
      ctx!.globalAlpha = 1; ctx!.lineWidth = 3.5; ctx!.lineCap = 'round';
      [col.x, col.y, col.z].forEach((c, k) => {
        const L = ext * 0.7 * fr.axes;
        const e: Vec3 = [o[0] + d.final[k] * L, o[1] + d.final[4 + k] * L, o[2] + d.final[8 + k] * L];
        const [ex, ey] = v(e);
        ctx!.strokeStyle = c; ctx!.beginPath(); ctx!.moveTo(ox, oy); ctx!.lineTo(ex, ey); ctx!.stroke();
      });
    }
    ctx!.globalAlpha = 1;
  }

  let start = 0, raf = 0, last: Frame = frameAt(d, DURATION, DURATION, T0);
  function tick(now: number) {
    if (!start) start = now;
    last = frameAt(d, now - start, DURATION, T0);
    draw(last);
    if (now - start < DURATION) raf = requestAnimationFrame(tick);
    else { fig.dataset.state = 'done'; raf = 0; }
  }
  function play() {
    cancelAnimationFrame(raf);
    col = colours(fig);
    still!.style.display = 'none'; canvas!.hidden = false;
    refit(); start = 0; fig.dataset.state = 'playing';
    raf = requestAnimationFrame(tick);
  }

  replay.hidden = false;
  replay.addEventListener('click', play);

  // Drag to turn the view (redraws the current frame).
  let dragging = false, px = 0, py = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    yaw += (e.clientX - px) * 0.01; pitch = Math.max(-1.4, Math.min(1.4, pitch + (e.clientY - py) * 0.01));
    px = e.clientX; py = e.clientY; refit(); draw(last);
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; draw(last = frameAt(d, DURATION, DURATION, T0)); fig.dataset.state = 'done'; } });
  window.addEventListener('resize', () => { if (!canvas.hidden) { refit(); draw(last); } });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) {
      io.disconnect();
      if (!reduce.matches) play();
    }
  }, { threshold: 0.4 });
  io.observe(fig);
}

export function initLiveRegistrations() {
  document.querySelectorAll<HTMLElement>('figure.live-reg').forEach(setup);
}
