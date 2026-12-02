import { defineConfig } from '@playwright/test';
import firstPart from '../../../../playwright.first-part.config';

export default defineConfig({
  ...firstPart,
  testDir: '.',
  testMatch: 'driver-context-cleanup.failure.ts',
  outputDir: '../../../../test-results/direct/ch15-cleanup',
  use: { ...firstPart.use, headless: true },
});
