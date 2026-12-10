export interface Control {
  device: 'mouse' | 'keyboard' | 'touch';
  input: string;
  action: string;
}

export const controls: readonly Control[] = [
  { device: 'mouse', input: 'Move the mouse', action: 'Aim the cannon' },
  { device: 'mouse', input: 'Click', action: 'Fire' },
  { device: 'keyboard', input: 'Left and right arrow keys', action: 'Turn the cannon while held' },
  { device: 'keyboard', input: 'Space', action: 'Fire' },
  { device: 'keyboard', input: 'P or Escape', action: 'Pause and resume' },
  { device: 'touch', input: 'Drag over the field', action: 'Aim the cannon' },
  { device: 'touch', input: 'Lift your finger', action: 'Fire' },
  { device: 'touch', input: 'Pause button', action: 'Pause and resume' },
];
