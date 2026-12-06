import { expect, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.describe('phase II: the anomaly', () => {
  test('hidden places open directly', async ({ page }) => {
    for (const path of ['/frame', '/home', '/c', '/mirror', '/institute', '/institute/papers/chair-problem', '/institute/objects', '/unfinished', '/appointment']) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page.locator('#world')).not.toBeEmpty();
    }
  });

  test('two rooms cannot both have the television', async ({ context }) => {
    const a = await context.newPage();
    await a.goto('/');
    await a.waitForTimeout(500);
    const b = await context.newPage();
    await b.goto('/');
    await expect(b.locator('.stage-img')).toHaveAttribute('alt', /no television anywhere/, { timeout: 8000 });
    await expect(a.locator('.stage-img')).toHaveAttribute('alt', /television sits on/);
    await a.close();
    await expect(b.locator('.stage-img')).toHaveAttribute('alt', /television sits on/, { timeout: 12000 });
  });

  test('turning the television off in one tab reaches the room in another', async ({ context }) => {
    const room = await context.newPage();
    await room.goto('/');
    const tv = await context.newPage();
    await tv.goto('/tv/00');
    await tv.waitForTimeout(800);
    await tv.getByRole('button', { name: 'power' }).click();
    await expect(room.locator('#whisper')).toContainText(/turned it off in the other room/, { timeout: 5000 });
  });

  test('a telephone dialled in one tab rings in the other', async ({ context }) => {
    const other = await context.newPage();
    await other.goto('/corridor');
    const phone = await context.newPage();
    await phone.goto('/telephone');
    await phone.waitForTimeout(2500);
    await phone.getByRole('button', { name: /pick up the receiver/ }).click();
    await phone.keyboard.type('001');
    await phone.keyboard.press('Enter');
    await expect(other.locator('.ringing')).toContainText('answer it', { timeout: 5000 });
    await other.getByRole('link', { name: 'answer it' }).click();
    await expect(other.locator('#world')).toContainText('you called from the other room', { timeout: 8000 });
  });

  test('2046 is an appointment', async ({ page }) => {
    await page.goto('/telephone');
    await page.getByRole('button', { name: /pick up the receiver/ }).click();
    await page.keyboard.type('2046');
    await page.keyboard.press('Enter');
    await page.getByRole('link', { name: 'go', exact: true }).click({ timeout: 8000 });
    await expect(page).toHaveURL(/\/appointment$/);
    await expect(page.locator('#world')).toContainText('December 5, 2046.');
    await expect(page.locator('#world')).toContainText('I’ll meet you here.');
    await expect(page.locator('#world')).toContainText('the appointment has not been cancelled.');
  });

  test('the recursive room is bounded and escapable', async ({ page }) => {
    await page.goto('/frame?d=99');
    await expect(page.getByRole('link', { name: /step into it/ })).toHaveAttribute('href', '/');
    await page.goto('/frame');
    await page.getByRole('link', { name: /look closer/ }).click();
    await expect(page).toHaveURL(/\/frame\?d=1$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/frame$/);
    await page.getByRole('link', { name: 'leave' }).click();
    await expect(page).toHaveURL(/\/corridor$/);
  });

  test('the institute publishes fiction, labelled as fiction', async ({ page, request }) => {
    await page.goto('/institute/papers/chair-problem');
    await expect(page.locator('#world')).toContainText(/fiction/i);
    const pdf = await request.get('/institute/papers/chair-problem.pdf');
    expect(pdf.status()).toBe(200);
    expect((await pdf.body()).toString('latin1')).toContain('not a real institute');
  });

  test('the old computer starts from the desert and has the internet', async ({ page }) => {
    await page.goto('/desert/terminal');
    const input = page.getByLabel('type a command');
    await input.fill('win');
    await input.press('Enter');
    await expect(page).toHaveURL(/\/c$/, { timeout: 5000 });
    await page.getByRole('button', { name: 'Internet' }).click();
    await expect(page.frameLocator('iframe').getByRole('heading', { name: 'Welcome to My Home Page!!' })).toBeVisible();
  });

  test('works with storage switched off', async ({ page }) => {
    await page.addInitScript(() => {
      for (const k of ['localStorage', 'sessionStorage'])
        Object.defineProperty(window, k, { get: () => { throw new Error('denied'); } });
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page.locator('.stage-img')).toBeVisible();
    await page.goto('/institute/objects');
    await expect(page.locator('#world')).toContainText('Object registry');
    expect(errors).toEqual([]);
  });
});
