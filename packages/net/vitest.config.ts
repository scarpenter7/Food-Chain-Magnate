import { defineConfig } from 'vitest/config';

// Whole games are played between several pages in these tests; a random player makes long games.
export default defineConfig({ test: { testTimeout: 240_000 } });
