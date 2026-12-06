import { expect, test, type Page } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const state = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('arpjw:somewhere') ?? '{}'));
async function patch(page: Page, fn: string) {
  await page.evaluate((body) => {
    const st = JSON.parse(localStorage.getItem('arpjw:somewhere') ?? '{}');
    st.flags = st.flags ?? {};
    new Function('st', body)(st);
    localStorage.setItem('arpjw:somewhere', JSON.stringify(st));
  }, fn);
}

test.describe('six perplexities', () => {
  test('the cup keeps time while you are away', async ({ page }) => {
    await page.goto('/');
    const cup = page.locator('.cup');
    await expect(cup).toHaveClass(/full/);
    await expect(cup).toHaveAccessibleName(/full, still warm/);
    await patch(page, "st.flags['cup:placed'] = Date.now() - 2 * 86400000");
    await page.reload();
    await expect(cup).toHaveClass(/half/);
    await patch(page, "st.flags['cup:placed'] = Date.now() - 8 * 86400000");
    await page.reload();
    await expect(cup).toHaveClass(/ring/);
    await cup.click();
    await expect(page.locator('#whisper')).toContainText('only the ring');
  });

  test('someone else uses the save once, from the third visit', async ({ page }) => {
    await page.goto('/');
    await patch(page, "st.visits = 2; st.lastChannel = '07'; st.fragmentsRead = []");
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await expect(page.locator('#whisper')).toContainText('someone else has been here');
    const st = await state(page);
    expect(st.lastChannel).not.toBe('07');
    expect(st.fragmentsRead).toEqual([st.flags['other:fragment']]);
    await page.goto('/fragments');
    await expect(page.locator('.frag.not-you')).toHaveCount(1);
    await expect(page.locator('.frag.not-you')).toHaveAttribute('title', 'read. not by you.');
    await page.goto('/');
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await expect(page.locator('#whisper')).not.toContainText('someone else');
  });

  test('narrowing the window reveals a second door that leads somewhere unbuilt', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const door = page.getByRole('link', { name: 'a narrow door that was not there before' });
    await expect(door).toBeHidden();
    await page.setViewportSize({ width: 1100, height: 800 });
    await page.waitForTimeout(200);
    await expect(door).toBeHidden();
    await page.setViewportSize({ width: 600, height: 900 });
    await expect(door).toBeVisible();
    await door.click();
    await expect(page).toHaveURL(/\/second-door$/);
    await expect(page.getByText('this place does not exist yet.')).toBeVisible();
    await expect(page.locator('.nowhere .sign')).toHaveText('/second-door');
  });

  test('a missing place is under construction, then finished on a later visit', async ({ page }) => {
    const res = await page.goto('/a/place/nobody/built');
    expect(res?.status()).toBe(404);
    await expect(page.getByText('it is under construction. please come back later.')).toBeVisible();
    await expect(page.locator('.nowhere .sign')).toHaveText('/a/place/nobody/built');
    await patch(page, "st.flags['site:/a/place/nobody/built'] = Date.now() - 2 * 3600000");
    await page.reload();
    await expect(page.getByText('this place exists now.')).toBeVisible();
    await expect(page.locator('.nowhere .plaque')).toHaveText('/a/place/nobody/built');
    await page.getByRole('link', { name: /door/ }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('a line between the paragraphs shows only while selected', async ({ page }) => {
    await page.goto('/institute/papers/chair-problem');
    const line = page.locator('.between');
    await expect(line).toHaveText('nobody has asked the chair.');
    expect(await line.evaluate((el) => getComputedStyle(el).color)).toBe('rgba(0, 0, 0, 0)');
    expect(await line.evaluate((el) => getComputedStyle(el, '::selection').color)).toBe('rgb(122, 42, 31)');
    await line.evaluate((el) => {
      const r = document.createRange();
      r.selectNodeContents(el.previousElementSibling!);
      r.setEndAfter(el);
      document.getSelection()!.removeAllRanges();
      document.getSelection()!.addRange(r);
    });
    await expect.poll(async () => (await state(page)).discoveries).toContain('between-the-lines');
  });

  test('the appointment can be put in a calendar; it is at the telephone booth', async ({ page, request }) => {
    await page.goto('/appointment');
    const link = page.getByRole('link', { name: 'put it in your calendar' });
    await expect(link).toHaveAttribute('href', '/appointment.ics');
    await expect(link).toHaveAttribute('download', 'appointment.ics');
    const res = await request.get('/appointment.ics');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('text/calendar');
    const ics = await res.text();
    expect(ics).toContain('DTSTART;VALUE=DATE:20461205');
    expect(ics).toContain('LOCATION:The telephone booth\\, Somewhere Else');
  });
});
