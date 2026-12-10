import { expect, test } from 'vitest';
import { GAME_TITLE } from './title.ts';

test('the game has its title', () => {
  expect(GAME_TITLE).toBe('Cat-a-pult 2');
});
