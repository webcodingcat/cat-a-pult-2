export interface Control {
  device: 'mouse' | 'keyboard' | 'touch';
  input: string;
  action: string;
}

export const controls: readonly Control[] = [
  { device: 'mouse', input: 'Move the mouse', action: 'Aim the cannon' },
  { device: 'mouse', input: 'Click', action: 'Fire' },
  { device: 'keyboard', input: 'Left and Right arrow keys', action: 'Aim the cannon' },
  { device: 'keyboard', input: 'Space', action: 'Fire' },
  { device: 'keyboard', input: 'P or Escape', action: 'Pause and resume' },
  { device: 'touch', input: 'Drag a finger over the field', action: 'Aim the cannon' },
  { device: 'touch', input: 'Lift the finger', action: 'Fire' },
  { device: 'touch', input: 'Pause button', action: 'Pause and resume' },
];
