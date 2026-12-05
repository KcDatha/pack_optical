import { test, expect } from '@playwright/test';
import { buildFixture, serve, hasFfmpeg } from '../../scripts/hero-video-fixture.mjs';

test('photo mode: hero shows the image, no video element, no video requests, no console errors', async ({ page }) => {
  const media: string[] = []; const errors: string[] = [];
  page.on('request', (r) => { if (/\.(mp4|webm)(\?|$)/.test(r.url())) media.push(r.url()); });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', (r) => errors.push('failed: ' + r.url()));
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('.olea-hero img.hero-img')).toBeVisible();
  await expect(page.locator('#heroVideo')).toHaveCount(0);
  await expect(page.locator('.olea-hero video')).toHaveCount(0);
  expect(media).toEqual([]);
  expect(errors).toEqual([]);
});

test.describe('video mode (fixture clip)', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'one desktop Chromium run is enough');
  let server: { close: () => void };
  test.beforeAll(async () => {
    test.setTimeout(240000);
    test.skip(!hasFfmpeg(), 'ffmpeg not available');
    buildFixture();
    server = await serve(4327);
  });
  test.afterAll(() => { server?.close(); });

  test('video element is muted, looping, inline, aria-hidden, poster is the hero image, and it plays over the photo', async ({ page }) => {
    await page.goto('http://localhost:4327/', { waitUntil: 'networkidle' });
    const v = page.locator('#heroVideo');
    await expect(v).toHaveCount(1);
    expect(await v.evaluate((e: HTMLVideoElement) => [e.muted, e.loop, e.controls, e.playsInline])).toEqual([true, true, false, true]);
    await expect(v).toHaveAttribute('aria-hidden', 'true');
    await expect(v).toHaveAttribute('preload', 'metadata');
    // identical source files are de-duplicated by Astro, so compare the asset stem rather than the name hero-1
    const stem = (u: string | null) => /\/_astro\/([^./]+)\./.exec(u ?? '')?.[1];
    const img = await page.locator('.olea-hero img.hero-img').getAttribute('src');
    expect(stem(await v.getAttribute('poster'))).toBe(stem(img));
    await expect(v).toHaveClass(/on/, { timeout: 10000 });
  });

  test('a broken video file leaves the photo visible', async ({ page }) => {
    await page.route('**/videos/*', (r) => r.abort());
    await page.goto('http://localhost:4327/', { waitUntil: 'networkidle' });
    await expect(page.locator('#heroVideo')).not.toHaveClass(/on/);
    await expect(page.locator('.olea-hero img.hero-img')).toBeVisible();
  });
});
