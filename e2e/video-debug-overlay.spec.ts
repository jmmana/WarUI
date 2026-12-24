import { expect, test } from '@playwright/test';

test('the video debug overlay stays out of the way and cleans up', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/war-video-debug.html');
  const seen = page.locator('#seen');
  const state = (id: string) =>
    page.locator(`#${id} .war-video-debug [data-metric="state"]`);
  await expect(state('seen')).toHaveText('state: paused');
  await expect(state('below')).toHaveText('state: suspended');
  await expect(
    page.locator('#below .war-video-debug [data-metric="fps"]'),
  ).toContainText('0 renders/s');

  // The box covers the start of the control bar: the button still gets the click.
  const button = seen.locator('[part="play-button"]');
  const box = (await seen.locator('.war-video-debug').boundingBox())!;
  const play = (await button.boundingBox())!;
  expect(box.x).toBeLessThan(play.x + play.width / 2);
  expect(box.y + box.height).toBeGreaterThan(play.y + play.height / 2);
  const asked = seen.evaluate(
    (player) =>
      new Promise((resolve) =>
        player.addEventListener('war-play', () => resolve(true), {
          once: true,
        }),
      ),
  );
  await button.click();
  expect(await asked).toBe(true);

  await seen.evaluate((player) => player.requestFullscreen());
  await expect(seen.locator('.war-video-debug')).toBeVisible();
  await page.evaluate(() => document.exitFullscreen());

  const left = await page.evaluate(() => {
    const { toggleDebugOverlay, getDebugResources } = (
      window as unknown as {
        overlay: {
          toggleDebugOverlay(player: Element, show: boolean): boolean;
          getDebugResources(): Record<string, number>;
        };
      }
    ).overlay;
    for (const player of document.querySelectorAll('war-video-player'))
      toggleDebugOverlay(player, false);
    return Object.values(getDebugResources()).reduce((sum, n) => sum + n, 0);
  });
  expect(left).toBe(0);
  await expect(page.locator('war-video-player .war-video-debug')).toHaveCount(
    0,
  );
});
