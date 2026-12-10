import { defaultConfig } from '../config.ts';
import type { Game } from '../core/index.ts';
import type { Renderer } from '../render/index.ts';
import { angleFromPoint } from './angle.ts';
import { turnAngle } from './turn.ts';

export interface InputHandlers {
  onPauseToggle(): void;
}

export function attachInput(
  canvas: HTMLCanvasElement,
  game: Game,
  renderer: Renderer,
  handlers: InputHandlers,
  maxAngle?: number,
  keyTurnSpeed = defaultConfig.keyTurnSpeed,
): () => void {
  const aimAt = (e: PointerEvent) => {
    const p = renderer.toField(e.clientX, e.clientY);
    game.aim(angleFromPoint(p.x, p.y, maxAngle));
  };
  let dragId: number | null = null;
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    dragId = e.pointerId;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // capture is optional
    }
    aimAt(e);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || e.pointerId === dragId) aimAt(e);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && e.pointerId !== dragId) return;
    dragId = null;
    aimAt(e);
    game.fire();
  };
  const onCancel = (e: PointerEvent) => {
    if (e.pointerId === dragId) dragId = null;
  };
  let left = false;
  let right = false;
  let raf = 0;
  let lastT = 0;
  const direction = (): -1 | 0 | 1 => (left === right ? 0 : left ? -1 : 1);
  const tick = (now: number) => {
    raf = 0;
    const dir = direction();
    if (dir === 0) return;
    if (game.state.phase === 'playing') {
      game.aim(
        turnAngle(
          game.state.angle,
          dir,
          Math.min(100, Math.max(0, now - lastT)),
          keyTurnSpeed,
          maxAngle,
        ),
      );
    }
    lastT = now;
    raf = requestAnimationFrame(tick);
  };
  const startLoop = () => {
    if (raf || direction() === 0) return;
    lastT = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const onKey = (e: KeyboardEvent) => {
    const playing = game.state.phase === 'playing';
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (playing) e.preventDefault();
      if (e.key === 'ArrowLeft') left = true;
      else right = true;
      startLoop();
      return;
    }
    if (e.key === ' ') {
      if (playing) e.preventDefault();
      if (!e.repeat && playing) game.fire();
      return;
    }
    if (e.repeat) return;
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') handlers.onPauseToggle();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') left = false;
    if (e.key === 'ArrowRight') right = false;
    startLoop();
  };
  const onBlur = () => {
    left = false;
    right = false;
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onCancel);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onCancel);
  };
}
