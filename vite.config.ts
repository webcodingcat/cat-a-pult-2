import { defineConfig } from 'vitest/config';

// The game is served from a GitHub Pages project page, so every URL lives
// under this sub-path, in development as well as in the build.
export default defineConfig({
  base: '/cat-a-pult-2/',
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
