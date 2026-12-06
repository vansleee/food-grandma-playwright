import { defineConfig } from '@playwright/test';
import firstPart from '../playwright.first-part.config';

export default defineConfig(firstPart, {
  testDir: './practice',
  testMatch: 'restaurant-mark-ready.reference.spec.ts',
  reporter: [['list'], ['json', { outputFile: process.env.RESULT_JSON }]],
  outputDir: process.env.TEST_OUTPUT_DIR,
});
