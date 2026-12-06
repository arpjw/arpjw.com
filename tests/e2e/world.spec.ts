import { expect, test } from '@playwright/test';

test.describe('somewhere else', () => {
  test('the room opens with the television on', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/arpjw/);
    await expect(page.getByRole('link', { name: /television/i }).first()).toBeVisible();
  });

  test('walking: room → corridor → staircase, and back with the browser', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('link', { name: /walk around|enter/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/corridor$/);
    await page.getByRole('link', { name: /red door/i }).click();
    await expect(page).toHaveURL(/\/staircase$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/corridor$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test('every place can be opened directly', async ({ page }) => {
    for (const path of [
      '/corridor',
      '/telephone',
      '/desert',
      '/window',
      '/archive',
      '/staircase',
      '/fragments',
      '/tv/03',
      '/credits',
    ]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page.locator('#world')).not.toBeEmpty();
    }
  });

  test('unknown places are a quiet 404 with a way back', async ({ page }) => {
    const res = await page.goto('/this/does/not/exist');
    expect(res?.status()).toBe(404);
    await expect(page.getByText('this place does not exist yet.')).toBeVisible();
    await page.getByRole('link', { name: /door/ }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('the television changes channels from the keyboard', async ({ page }) => {
    await page.goto('/tv/01');
    await page.keyboard.press('ArrowUp');
    await expect(page).toHaveURL(/\/tv\/02$/);
  });

  test('the telephone connects 00 to channel 00', async ({ page }) => {
    await page.goto('/telephone');
    await page
      .getByRole('button', { name: /pick up/i })
      .first()
      .click();
    await page.getByRole('button', { name: /^0$/ }).click();
    await page.getByRole('button', { name: /^0$/ }).click();
    await page.getByRole('button', { name: /^call$/ }).click();
    await page.getByRole('link', { name: 'go' }).click({ timeout: 20_000 });
    await expect(page).toHaveURL(/\/tv\/00$/);
  });

  test('the desert computer answers', async ({ page }) => {
    await page.goto('/desert/terminal');
    const input = page.getByLabel('type a command');
    await input.fill('ls');
    await input.press('Enter');
    await expect(page.getByRole('log')).toContainText('notes.txt');
  });

  test('discoveries persist locally and can be forgotten', async ({ page }) => {
    await page.goto('/nothing');
    await page.goto('/');
    const stored = await page.evaluate(() => localStorage.getItem('arpjw:somewhere'));
    expect(stored).toContain('nothing-page');
    page.on('dialog', (d) => d.accept());
    await page
      .getByRole('button', { name: /forget/i })
      .first()
      .click();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('arpjw:somewhere') ?? ''))
      .not.toContain('nothing-page');
  });

  test('reduced motion is respected', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('http://localhost:4173/');
    await expect(page.locator('html')).toHaveClass(/reduce-motion/);
    await ctx.close();
  });

  test('missing images fall back without breaking the room', async ({ page }) => {
    await page.route('**/assets/scenes/**', (r) => r.abort());
    await page.goto('/corridor');
    await expect(page.getByRole('link', { name: /red door/i })).toBeVisible();
  });
});
