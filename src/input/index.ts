import type { Game } from '../core/index.ts';
import type { Renderer } from '../render/index.ts';
import { angleFromPoint } from './angle.ts';

export interface InputHandlers {
  onPauseToggle(): void;
}

export function attachInput(
  canvas: HTMLCanvasElement,
  game: Game,
  renderer: Renderer,
  handlers: InputHandlers,
  maxAngle?: number,
): () => void {
  const aimAt = (e: PointerEvent) => {
    const p = renderer.toField(e.clientX, e.clientY);
    game.aim(angleFromPoint(p.x, p.y, maxAngle));
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') aimAt(e);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    aimAt(e);
    game.fire();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.repeat) return;
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') handlers.onPauseToggle();
  };
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  return () => {
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
  };
}
