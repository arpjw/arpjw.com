import { expect, test, type Page } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const flags = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('arpjw:somewhere') ?? '{}').flags ?? {});

async function openArtifact(page: Page, label: RegExp) {
  await page.goto('/archive');
  await page.getByRole('listitem', { name: label }).click();
}

test.describe('five errands', () => {
  test('putting side B back before the end does not count as hearing it', async ({ page }) => {
    await page.goto('/archive');
    await page.evaluate(() => {
      const st = JSON.parse(localStorage.getItem('arpjw:somewhere') ?? '{}');
      st.flags = { ...(st.flags ?? {}), 'tape:recorded': true, 'tape:at': 'desk' };
      localStorage.setItem('arpjw:somewhere', JSON.stringify(st));
    });
    await openArtifact(page, /cassette/);
    await page.getByRole('button', { name: 'play side b' }).click();
    await expect(page.locator('.tape-heard')).toContainText('shallow water', { timeout: 5000 });
    await page.getByRole('button', { name: 'put it back' }).click();
    await page.waitForTimeout(13500);
    expect((await flags(page))['tape:heard']).toBeFalsy();
  });

  test('side B records the booth after you leave it there', async ({ page }) => {
    await openArtifact(page, /cassette/);
    await page.getByRole('button', { name: 'turn it over' }).click();
    await expect(page.locator('.inspect')).toContainText('side B: blank.');
    await expect(page.getByRole('button', { name: 'play side b' })).toHaveCount(0);
    await page.getByRole('button', { name: 'take it with you' }).click();
    await expect(page.getByRole('listitem', { name: /cassette/ })).toHaveCount(0);

    await page.goto('/telephone');
    await page.getByRole('button', { name: 'leave the cassette' }).click();
    await expect(page.locator('#world')).toContainText('you leave the cassette');
    await page.getByRole('link', { name: 'swim back' }).click();
    await expect(page).toHaveURL(/\/$/);
    expect((await flags(page))['tape:recorded']).toBe(true);
    await page.goto('/telephone');
    await expect(page.locator('#world')).toContainText('there is a cassette on the shelf');
    await page.getByRole('button', { name: 'take the cassette' }).click();

    await openArtifact(page, /cassette/);
    await page.getByRole('button', { name: 'play side b' }).click();
    await page.waitForTimeout(1000);
    // playing it again starts it over rather than layering a second copy
    await page.getByRole('button', { name: 'play side b' }).click();
    const heard = page.locator('.tape-heard');
    await expect(heard).toContainText('shallow water', { timeout: 5000 });
    await expect(heard).toContainText('the receiver settles');
    await expect(heard.getByText('(a knock.)')).toHaveCount(3, { timeout: 15000 });
    await expect.poll(async () => (await flags(page))['tape:heard'], { timeout: 15000 }).toBe(true);
    await expect(heard).toContainText('the end of the tape');
    await page.waitForTimeout(1500);
    await expect(heard.getByText('(a knock.)')).toHaveCount(3);
    await expect(heard.getByText(/the end of the tape/)).toHaveCount(1);
    // side A still goes where it always went
    await expect(page.getByRole('link', { name: /follow it|go there/ })).toHaveAttribute('href', '/tv/01');

    await page.goto('/telephone');
    await expect(page.locator('.caption')).toContainText('three knocks. from underneath the water.', { timeout: 8000 });
  });

  test('the ticket punches only after channel 04, and the platform leaves', async ({ page }) => {
    test.setTimeout(60_000);
    await openArtifact(page, /train ticket/);
    await page.getByRole('button', { name: 'turn it over' }).click();
    await expect(page.locator('.inspect-card')).not.toHaveClass(/punched/);

    await page.goto('/tv/04');
    await page.waitForTimeout(600);
    expect((await flags(page))['platform:gone']).toBeFalsy();
    await openArtifact(page, /train ticket/);
    await page.getByRole('button', { name: 'turn it over' }).click();
    await expect(page.locator('.inspect-card')).toHaveClass(/punched/);
    await expect(page.locator('.inspect')).toContainText('punched.');
    await page.reload();
    await page.getByRole('listitem', { name: /train ticket/ }).click();
    await expect(page.locator('.inspect-card')).toHaveClass(/punched/);

    await page.goto('/tv/04');
    await expect(page.locator('#world')).toContainText('the platform is leaving', { timeout: 8000 });
    await expect(page.locator('#world')).toContainText('the platform has gone', { timeout: 30000 });
    expect((await flags(page))['platform:gone']).toBe(true);

    await page.goto('/window');
    await expect(page.locator('.caption')).toContainText('a bench goes past outside. one of its slats is red.', {
      timeout: 10000,
    });
  });

  test('the carbon copy gives up its plan section by section', async ({ page }) => {
    await page.goto('/institute/correspondence');
    const sheet = page.getByRole('img', { name: /carbon-copy pad/ });
    await expect(page.locator('.carbon-marks li')).toHaveCount(0);
    await sheet.focus();
    for (let i = 0; i < 6; i++) await page.keyboard.press('Enter');
    await expect(page.locator('.carbon-marks li')).toHaveCount(6);
    await expect(page.locator('.carbon-marks')).toContainText('labelled, neatly: cupboard.');
    await page.reload();
    await expect(page.locator('.carbon-marks li')).toHaveCount(6);
  });

  test('rubbing with a pointer reveals the part rubbed', async ({ page, isMobile }) => {
    test.skip(isMobile, 'mouse drag');
    await page.goto('/institute/correspondence');
    await page.locator('.carbon-sheet').scrollIntoViewIfNeeded();
    const box = (await page.locator('.carbon-sheet').boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.75);
    await page.mouse.down();
    for (let k = 0; k < 6; k++)
      for (let x = 0.7; x <= 0.98; x += 0.02)
        await page.mouse.move(box.x + box.width * (k % 2 ? 1.68 - x : x), box.y + box.height * (0.6 + k * 0.06));
    await page.mouse.up();
    await expect(page.locator('.carbon-marks')).toContainText('cupboard');
    await expect(page.locator('.carbon-marks')).not.toContainText('CORRIDOR');
  });

  test('sitting in the chair, once, and the number under the sill', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'sit down' })).toBeHidden();
    await page.locator('[data-spot="chair"]').click();
    await page.getByRole('button', { name: 'sit down' }).click();
    await expect(page.locator('.seated .pencil')).toHaveText('746');
    await page.getByRole('button', { name: 'stand up' }).click();
    await expect(page.locator('.seated')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'sit down' })).toBeHidden();
    // the chair still moves the television
    await page.locator('[data-spot="chair"]').click();
    await expect(page.locator('#whisper')).toContainText('back where it was.');
    await page.reload();
    await page.locator('[data-spot="chair"]').click();
    await expect(page.getByRole('button', { name: 'sit down' })).toBeHidden();

    await page.goto('/window');
    await page.locator('[data-spot="sill"]').click();
    await expect(page.locator('.caption')).toContainText('746');

    await page.goto('/telephone');
    await page.getByRole('button', { name: /pick up the receiver/ }).click();
    await page.keyboard.type('746');
    await page.keyboard.press('Enter');
    await expect(page.locator('#world')).toContainText('Could you stand up? We’re trying to photograph the room.', {
      timeout: 10000,
    });
  });

  test('printing shows the other side', async ({ page, browserName, isMobile }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.print-room img')).toBeVisible();
    await expect(page.locator('.printed')).toBeHidden();
    await page.goto('/telephone');
    await expect(page.locator('.print-telephone')).toContainText('four bolts');
    await page.goto('/institute/papers/chair-problem');
    await expect(page.locator('.inst-paper')).toContainText('Nobody has been observed to sit in it.');
    await expect(page.locator('.cup-dents')).toBeVisible();
    await expect(page.locator('.cup-dents g')).toHaveCount(4);
    await expect(page.getByRole('link', { name: /typeset version/ })).toHaveAttribute(
      'href',
      '/institute/papers/chair-problem.pdf',
    );
    await page.emulateMedia({ media: 'screen' });
    await expect(page.locator('.cup-dents')).toBeHidden();
    if (browserName === 'chromium' && !isMobile) {
      const pdf = await page.pdf({ printBackground: false });
      expect(pdf.byteLength).toBeGreaterThan(10_000);
    }
  });

  test('forget clears the errands too', async ({ page }) => {
    await page.goto('/institute/correspondence');
    await page.getByRole('img', { name: /carbon-copy pad/ }).focus();
    await page.keyboard.press('Enter');
    await page.goto('/');
    await page.locator('[data-spot="chair"]').click();
    await page.getByRole('button', { name: 'sit down' }).click();
    await page.getByRole('button', { name: 'stand up' }).click();
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'forget' }).click();
    const f = await flags(page);
    expect(f['chair:sat']).toBeUndefined();
    expect(f['carbon:rubbed']).toBeUndefined();
  });
});
