import { cellCentre, FIELD, type GameEvent, type GameState } from '../core/index.ts';
import { createAnimations } from './animations.ts';
import { accent, fieldBackground, palette } from './palette.ts';

export interface Renderer {
  resize(): void;
  draw(state: GameState, events: GameEvent[], dtMs: number): void;
  toField(clientX: number, clientY: number): { x: number; y: number };
}

const GLOW = 8; // sprite padding in logical units
const AIM_LENGTH = 90;
const MOUTH = 18; // distance of the mouth from the cannon centre
const NEXT = { x: 120, y: 572 };

export function createRenderer(canvas: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  let scale = 1;
  let sprites = new Map<string, HTMLCanvasElement>();
  const animations = createAnimations();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motion.matches;
  motion.addEventListener('change', (e) => {
    reducedMotion = e.matches;
  });

  function makeSprite(hex: string): HTMLCanvasElement {
    const size = Math.ceil((FIELD.bubbleRadius + GLOW) * 2 * scale);
    const sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const c = sprite.getContext('2d');
    if (!c) return sprite;
    const mid = size / 2;
    const r = FIELD.bubbleRadius * scale;
    c.shadowColor = hex;
    c.shadowBlur = GLOW * scale;
    c.fillStyle = hex;
    c.beginPath();
    c.arc(mid, mid, r - 1 * scale, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
    const core = c.createRadialGradient(mid - r * 0.3, mid - r * 0.3, 0, mid, mid, r);
    core.addColorStop(0, 'rgba(255,255,255,0.7)');
    core.addColorStop(0.5, 'rgba(255,255,255,0)');
    c.fillStyle = core;
    c.beginPath();
    c.arc(mid, mid, r - 1 * scale, 0, Math.PI * 2);
    c.fill();
    return sprite;
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = canvas.width / FIELD.width;
    sprites = new Map(Object.entries(palette).map(([id, hex]) => [id, makeSprite(hex)]));
  }

  function bubble(colour: string, x: number, y: number, k = 1, alpha = 1) {
    const sprite = sprites.get(colour);
    if (!sprite || !ctx) return;
    ctx.globalAlpha = alpha;
    const w = sprite.width * k;
    ctx.drawImage(sprite, x * scale - w / 2, y * scale - w / 2, w, w);
    ctx.globalAlpha = 1;
  }

  function cat(angle: number) {
    if (!ctx) return;
    const { x, y } = FIELD.cannon;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.moveTo(-20, -9);
    ctx.lineTo(-18, -32);
    ctx.lineTo(-4, -21);
    ctx.moveTo(20, -9);
    ctx.lineTo(18, -32);
    ctx.lineTo(4, -21);
    for (const side of [-1, 1]) {
      for (const dy of [-5, 0, 5]) {
        ctx.moveTo(side * 22, -14 + dy + 12);
        ctx.lineTo(side * 36, -14 + dy * 2 + 12);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  function draw(state: GameState, events: GameEvent[] = [], dtMs = 0) {
    if (!ctx) return;
    animations.add(events, state.grid);
    if (state.phase !== 'paused') animations.advance(dtMs);
    const frame = animations.frame(reducedMotion);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = fieldBackground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    state.grid.rows.forEach((row, r) => {
      row.forEach((b, c) => {
        if (!b) return;
        const p = cellCentre(state.grid, r, c);
        bubble(b.colour, p.x, p.y - frame.slideOffset);
      });
    });
    for (const a of frame.bubbles) bubble(a.colour, a.x, a.y, a.scale, a.alpha);

    const { x: px, y: py } = FIELD.cannon;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, FIELD.lossLineY);
    ctx.lineTo(FIELD.width, FIELD.lossLineY);
    ctx.stroke();
    ctx.setLineDash([]);
    cat(state.angle);
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(px + Math.sin(state.angle) * MOUTH, py - Math.cos(state.angle) * MOUTH);
    ctx.lineTo(
      px + Math.sin(state.angle) * (MOUTH + AIM_LENGTH),
      py - Math.cos(state.angle) * (MOUTH + AIM_LENGTH),
    );
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    bubble(
      state.current.colour,
      px + Math.sin(state.angle) * MOUTH,
      py - Math.cos(state.angle) * MOUTH,
    );
    bubble(state.next.colour, NEXT.x, NEXT.y);
    if (state.flying) bubble(state.flying.bubble.colour, state.flying.x, state.flying.y);
  }

  function toField(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * FIELD.width,
      y: ((clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  return { resize, draw, toField };
}
