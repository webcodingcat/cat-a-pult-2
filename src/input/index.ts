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
  _handlers: InputHandlers,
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
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  return () => {
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
  };
}
