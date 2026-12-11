import { chromium, expect } from '@playwright/test';

// No AI calls or form submissions: checks the opening frame and sample selection.
const base = process.env.CHECK_BASE || 'http://localhost:3011';
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const width of [1440, 900, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(`${base}/visualizer`);
    const stage = page.locator('.nv-stage');
    const image = stage.locator(':scope > img');
    await expect(image).toHaveAttribute('src', '/visualizer/sample-building.webp');
    await expect.poll(() => image.evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true);
    await expect(image).toHaveCSS('object-fit', 'cover');
    const frame = await stage.boundingBox(), photo = await image.boundingBox();
    expect(Math.abs(frame.width - photo.width)).toBeLessThan(1);
    expect(Math.abs(frame.height - photo.height)).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('.nv-upload-caption .nv-quiet').click();
    await expect(image).toHaveAttribute('src', /^data:image\/jpeg/);
    await expect(image).toHaveCSS('object-fit', 'contain');
    await expect(stage).not.toHaveClass(/nv-preview-sample/);
    await expect(page.locator('.nv-panel-footer button')).toBeEnabled();
    console.log(`PASS ${width}px: opening image fills frame; selected photo remains uncropped; Continue enabled.`);
  }
} finally {
  await browser.close();
}
