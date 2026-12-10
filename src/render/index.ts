import { cellCentre, FIELD, type GameEvent, type GameState } from '../core/index.ts';
import { accent, fieldBackground, palette } from './palette.ts';

export interface Renderer {
  resize(): void;
  draw(state: GameState, events: GameEvent[], dtMs: number): void;
  toField(clientX: number, clientY: number): { x: number; y: number };
}

const GLOW = 8; // sprite padding in logical units
const AIM_LENGTH = 90;
const NEXT = { x: 120, y: 572 };

export function createRenderer(canvas: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  let scale = 1;
  let sprites = new Map<string, HTMLCanvasElement>();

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
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = canvas.width / FIELD.width;
    sprites = new Map(Object.entries(palette).map(([id, hex]) => [id, makeSprite(hex)]));
  }

  function bubble(colour: string, x: number, y: number) {
    const sprite = sprites.get(colour);
    if (!sprite || !ctx) return;
    ctx.drawImage(
      sprite,
      (x - FIELD.bubbleRadius - GLOW) * scale,
      (y - FIELD.bubbleRadius - GLOW) * scale,
      sprite.width,
      sprite.height,
    );
  }

  function draw(state: GameState) {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = fieldBackground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    state.grid.rows.forEach((row, r) => {
      row.forEach((b, c) => {
        if (!b) return;
        const p = cellCentre(state.grid, r, c);
        bubble(b.colour, p.x, p.y);
      });
    });

    const { x: px, y: py } = FIELD.cannon;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, FIELD.lossLineY);
    ctx.lineTo(FIELD.width, FIELD.lossLineY);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(px, py, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(px + Math.sin(state.angle) * 24, py - Math.cos(state.angle) * 24);
    ctx.lineTo(
      px + Math.sin(state.angle) * (24 + AIM_LENGTH),
      py - Math.cos(state.angle) * (24 + AIM_LENGTH),
    );
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    bubble(state.current.colour, px, py);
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
