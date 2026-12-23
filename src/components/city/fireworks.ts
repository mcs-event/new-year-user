// Fireworks on a 2D canvas laid over the page: rockets climb, open into glowing sparks and burn out.
// Used over the city (CityScene) and over the final leaderboard (BoardFireworks).

type Rgb = readonly [number, number, number];
const GOLD: Rgb = [255, 200, 90], CREAM: Rgb = [255, 238, 200], RED: Rgb = [255, 90, 100];
const TEAL: Rgb = [90, 235, 225], PINK: Rgb = [255, 125, 190], BLUE: Rgb = [125, 165, 255];

/** willow: long golden threads that hang down; ball: a round burst with a second colour inside */
export type Shell = { at: number; x: number; y: number; size: number; kind: "ball" | "willow"; outer: Rgb; inner: Rgb };
const ball = (at: number, x: number, y: number, size: number, outer: Rgb, inner: Rgb): Shell => ({ at, x, y, size, kind: "ball", outer, inner });
const willow = (at: number, x: number, y: number, size: number): Shell => ({ at, x, y, size, kind: "willow", outer: GOLD, inner: CREAM });

// x: across the board's column, y: down the screen, at: seconds. Each ends on three together.
export const BOARD_SHOW: Shell[] = [
  ball(0, 0.3, 0.24, 1, RED, GOLD), ball(0.45, 0.74, 0.19, 0.9, TEAL, CREAM), willow(0.95, 0.5, 0.2, 1.1),
  ball(1.5, 0.2, 0.32, 0.8, PINK, CREAM), ball(1.85, 0.8, 0.31, 0.85, BLUE, TEAL),
  ball(2.6, 0.22, 0.22, 0.95, GOLD, RED), ball(2.7, 0.78, 0.22, 0.95, GOLD, TEAL), willow(2.8, 0.5, 0.17, 1.3),
];
export const PRIZE_SHOW: Shell[] = [
  ball(0, 0.3, 0.24, 1, GOLD, CREAM), ball(0.4, 0.74, 0.19, 0.95, CREAM, GOLD), willow(0.85, 0.5, 0.2, 1.15),
  ball(1.3, 0.2, 0.32, 0.85, GOLD, RED), ball(1.6, 0.8, 0.31, 0.9, GOLD, CREAM), willow(2, 0.32, 0.2, 1), willow(2.2, 0.7, 0.2, 1),
  ball(2.9, 0.2, 0.22, 1, GOLD, CREAM), ball(3, 0.8, 0.22, 1, GOLD, CREAM), ball(3.1, 0.5, 0.33, 0.9, CREAM, GOLD), willow(3.15, 0.5, 0.16, 1.45),
];

/** The big one over the city (18:00 on 24 Dec, and the button on the Showtime page) */
export const CITY_SHOW: Shell[] = [
  willow(0, 0.5, 0.2, 1.2), ball(0.5, 0.22, 0.26, 1, RED, GOLD), ball(0.8, 0.78, 0.22, 1, TEAL, CREAM),
  ball(1.4, 0.4, 0.17, 0.9, PINK, CREAM), willow(1.8, 0.7, 0.24, 1.1), ball(2.2, 0.16, 0.2, 0.95, BLUE, TEAL),
  ball(2.7, 0.56, 0.3, 0.85, GOLD, RED), ball(3.1, 0.86, 0.3, 0.9, RED, CREAM), willow(3.4, 0.32, 0.2, 1.1),
  ball(4.3, 0.2, 0.24, 1.05, GOLD, TEAL), ball(4.4, 0.8, 0.24, 1.05, GOLD, PINK),
  ball(4.6, 0.36, 0.34, 0.8, CREAM, RED), ball(4.7, 0.64, 0.34, 0.8, CREAM, BLUE), willow(4.8, 0.5, 0.18, 1.6),
];
/** CITY_SHOW from the first rocket to the last spark */
export const CITY_SHOW_MS = 8000;

/** Seconds a rocket climbs before it opens */
const RISE = 0.75;

type Spark = {
  x: number; y: number; vx: number; vy: number; age: number; life: number; size: number;
  drag: number; fall: number; twinkle: number; flash?: boolean; sprite: HTMLCanvasElement;
};

/** A soft round light: white-hot in the middle, its colour around */
function lightSprite([r, g, b]: Rgb) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d")!;
  const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "rgba(255, 255, 255, 1)");
  glow.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 1)`);
  glow.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.28)`);
  glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 32, 32);
  return c;
}

type Options = {
  /** ms before the first rocket */
  delay?: number;
  /** The show is at most this wide (px), centred */
  width?: number;
  scale?: number;
  /** Where the rockets start, down the canvas (0–1) */
  from?: number;
  /** While true the first rocket waits */
  blocked?: () => boolean;
  onStart?: () => void;
  onEnd?: () => void;
};

/** Plays the show once; the returned function stops it. */
export function runFireworks(el: HTMLCanvasElement, show: Shell[], options: Options = {}) {
  const { delay = 0, width = 860, scale = 1, from = 0.85, blocked, onStart, onEnd } = options;
  const ctx = el.getContext("2d");
  if (!ctx) return () => {};
  const end = show[show.length - 1].at + RISE;
  const sprites = new Map<Rgb, HTMLCanvasElement>();
  const light = (c: Rgb) => {
    if (!sprites.has(c)) sprites.set(c, lightSprite(c));
    return sprites.get(c)!;
  };
  const opened = new Set<Shell>();
  let sparks: Spark[] = [];
  let ready = performance.now() + delay;
  let last = 0;
  let time = 0;
  let frame = requestAnimationFrame(draw);

  function open(shell: Shell, x: number, y: number, radius: number) {
    const hanging = shell.kind === "willow";
    const count = hanging ? 70 : 110;
    for (let i = 0; i < count; i++) {
      // Evenly over a sphere seen from the front, so the burst looks round and full
      const inner = !hanging && i % 3 === 0;
      const up = 1 - 2 * (i + 0.5) / count;
      const angle = i * 2.39996;
      const flat = Math.sqrt(1 - up * up);
      const drag = hanging ? 1.9 : 2.9;
      const speed = radius * drag * (inner ? 0.5 : 1) * (0.92 + Math.random() * 0.16);
      sparks.push({
        x, y, vx: Math.cos(angle) * flat * speed, vy: up * speed, age: 0,
        life: hanging ? 1.7 + Math.random() * 0.6 : 1.1 + Math.random() * 0.5,
        size: (hanging ? 6 : 8) * (inner ? 0.9 : 1), drag, fall: radius * (hanging ? 0.75 : 0.5),
        twinkle: Math.random() * 6.28, sprite: light(inner || (hanging && i % 4 === 0) ? shell.inner : shell.outer),
      });
    }
    // The flash as it opens
    sparks.push({ x, y, vx: 0, vy: 0, age: 0, life: 0.3, size: radius * 1.3, drag: 0, fall: 0, twinkle: 0, sprite: light(CREAM), flash: true });
  }

  function draw(now: number) {
    if (!el || !ctx) return;
    if (!last) {
      if (blocked?.()) ready = now + 300;
      if (now < ready) { frame = requestAnimationFrame(draw); return; }
      onStart?.();
      last = now;
    }
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    time += dt;

    const w = el.clientWidth, h = el.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Fading the last frame, not clearing it, leaves a tail of light behind every spark
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1 - Math.exp(-dt * 11);
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    // On a wide screen the show stays in the middle
    const span = Math.min(w, width);
    const base = Math.min(w * 0.34, h * 0.19, 170) * scale;
    for (const shell of show) {
      const climb = (time - shell.at) / RISE;
      if (climb < 0 || opened.has(shell)) continue;
      const x = (w - span) / 2 + span * shell.x;
      const top = h * shell.y;
      if (climb >= 1) { opened.add(shell); open(shell, x, top, base * shell.size); continue; }
      // The rocket slows as it nears the top
      const y = top + (h * from - top) * (1 - climb) ** 2;
      const sway = Math.sin(climb * 9) * 2;
      ctx.globalAlpha = 0.9;
      ctx.drawImage(light(CREAM), x + sway - 5, y - 5, 10, 10);
      ctx.globalAlpha = 0.5;
      ctx.drawImage(light(GOLD), x + sway - 3 + (Math.random() - 0.5) * 5, y + 5 + Math.random() * 10, 6, 6);
    }

    sparks = sparks.filter((s) => (s.age += dt) < s.life);
    for (const s of sparks) {
      const slow = Math.exp(-s.drag * dt);
      s.vx *= slow;
      s.vy = s.vy * slow + s.fall * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const left = 1 - s.age / s.life;
      // Glitters as it burns out
      const glitter = left < 0.45 ? 0.55 + 0.45 * Math.sin(s.twinkle + s.age * 34) : 1;
      // Sparks start faint: together in one spot they would be a white disc
      const alpha = s.flash ? 0.3 * left : Math.min(1, left * 1.7, 0.15 + s.age * 5) * glitter;
      ctx.globalAlpha = alpha;
      const size = s.size * (0.55 + 0.45 * left);
      ctx.drawImage(s.sprite, s.x - size / 2, s.y - size / 2, size, size);
    }

    if (time > end && !sparks.length) onEnd?.();
    else frame = requestAnimationFrame(draw);
  }
  return () => cancelAnimationFrame(frame);
}
