import { test, expect } from '@playwright/test';
import path from 'node:path';

const target = process.env.VISUAL_TARGET ?? 'pages/v1.html';

test('homepage matches visual baseline', async ({ page }) => {
  await page.goto('file://' + path.resolve(process.cwd(), target));
  await expect(page).toHaveScreenshot('home.png');
});
