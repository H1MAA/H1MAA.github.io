// Frames theme motion.
// 1. Every [data-frame] mark is a damped spring around its rest angle. The mouse passing near a mark
//    knocks it, and it settles back in real time. The loop runs only while something is moving.
//    Off under reduced motion.
// 2. The header's frame path (you / section / part) follows the part of the page you're reading.

const K = 90; // spring stiffness (1/s^2)
const C = 7; // damping (1/s): underdamped, so marks swing a little before settling
const MAX_V = 600; // deg/s
const HOVER_RADIUS = 70; // px

interface Spring { el: HTMLElement; rest: number; a: number; v: number; }

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

export function initFrameSprings(): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const springs: Spring[] = [...document.querySelectorAll<HTMLElement>('[data-frame]')].map((el) => {
    const rest = Number(el.dataset.rest ?? 0) || 0;
    return { el, rest, a: rest, v: 0 };
  });
  if (!springs.length) return;

  let running = false;
  let lastT = 0;
  function step(t: number) {
    const dt = lastT ? Math.min((t - lastT) / 1000, 1 / 30) : 1 / 60;
    lastT = t;
    let moving = false;
    for (const s of springs) {
      const acc = -K * (s.a - s.rest) - C * s.v;
      s.v += acc * dt;
      s.a += s.v * dt;
      if (Math.abs(s.v) > 0.2 || Math.abs(s.a - s.rest) > 0.1) moving = true;
      else { s.a = s.rest; s.v = 0; }
      s.el.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
    }
    if (moving) requestAnimationFrame(step);
    else { running = false; lastT = 0; }
  }
  function kick() {
    if (running || reduce.matches) return;
    running = true;
    requestAnimationFrame(step);
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduce.matches) return;
    let hit = false;
    for (const s of springs) {
      const r = s.el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d > HOVER_RADIUS) continue;
      const f = 1 - d / HOVER_RADIUS;
      s.v = clamp(s.v + (e.movementX - 0.6 * e.movementY) * f * 30, -MAX_V, MAX_V);
      hit = true;
    }
    if (hit) kick();
  }, { passive: true });
}

export function initFramePath(): void {
  const nav = document.querySelector<HTMLElement>('.fpath[data-live]');
  if (!nav) return;
  const targets = [...document.querySelectorAll<HTMLElement>('[data-fp]')];
  let shown = '\u0000';
  function crumb(label: string, href: string, current: boolean): string {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (current) a.setAttribute('aria-current', 'location');
    return `<span class="crumb"><span class="sep" aria-hidden="true">/</span>${a.outerHTML}</span>`;
  }
  let queued = false;
  function update() {
    queued = false;
    const line = 120;
    let current: HTMLElement | undefined;
    for (const t of targets) if (t.getBoundingClientRect().top <= line) current = t;
    const fp = current?.dataset.fp ?? '';
    if (fp === shown) return;
    shown = fp;
    const parts = fp ? fp.split('/') : [];
    const section = current?.closest<HTMLElement>('section[data-fp]');
    const items = [crumb('you', '#about', parts.length === 0)];
    if (parts[0] && section) items.push(crumb(parts[0], `#${section.id}`, parts.length === 1));
    if (parts[1] && current) items.push(crumb(parts[1], `#${current.id}`, true));
    nav!.innerHTML = items.join('');
  }
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}
