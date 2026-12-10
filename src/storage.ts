const KEY = 'cat-a-pult-2.highscore';

let memory = 0;

/** Reads the stored high score; a missing, unreadable or blocked value counts as 0. */
export function loadHighScore(): number {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw !== null && /^\d+$/.test(raw)) {
      memory = Number(raw);
    }
  } catch {
    // storage blocked: fall back to memory
  }
  return memory;
}

/** Stores the high score; when storage is blocked it is kept in memory only. */
export function saveHighScore(score: number): void {
  memory = score;
  try {
    window.localStorage.setItem(KEY, String(score));
  } catch {
    // storage blocked or full: memory keeps it
  }
}
