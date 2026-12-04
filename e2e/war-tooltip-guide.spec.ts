import { expect, test, type Page } from '@playwright/test';

async function fixture(page: Page, body: string) {
  await page.goto('/e2e/fixtures/war-element.html');
  await page.evaluate(async (markup) => {
    await customElements.whenDefined('war-tooltip-guide');
    document.body.innerHTML = markup;
  }, body);
}

test('WarTooltipGuide uses a focusable beacon and follows a moved anchor', async ({
  page,
}) => {
  await fixture(
    page,
    '<button id="action" style="margin:100px">Export</button><war-tooltip-guide target="#action" beacon content="Export this report"></war-tooltip-guide>',
  );
  const beacon = page.getByRole('button', { name: 'Show feature help' });
  await expect(beacon).toBeVisible();
  const before = (await beacon.boundingBox())!.x;
  await page.locator('#action').evaluate((node) => {
    node.style.transform = 'translateX(90px)';
  });
  await expect
    .poll(async () => (await beacon.boundingBox())?.x)
    .toBeCloseTo(before + 90, 0);
  await beacon.click();
  await expect(page.getByRole('dialog')).toContainText('Export this report');
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(beacon).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('Hint dismissed');
});

test('WarTooltipGuide spotlight manages focus and allows optional click-through', async ({
  page,
}) => {
  await fixture(
    page,
    '<button id="start">Launch</button><button id="target" style="position:absolute;top:160px;left:170px">Highlight</button><button id="outside" style="position:absolute;top:240px;left:420px">Outside</button><war-tooltip-guide target="#target" spotlight content="Highlight this"></war-tooltip-guide>',
  );
  const origin = page.getByRole('button', { name: 'Launch' });
  await origin.focus();
  const guide = page.locator('war-tooltip-guide');
  await guide.evaluate((element) =>
    (element as HTMLElement & { show(): Promise<boolean> }).show(),
  );
  await expect(page.getByRole('button', { name: 'Highlight' })).toBeFocused();
  const outside = page.getByRole('button', { name: 'Outside' });
  const hitsOutside = () =>
    outside.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return document.elementFromPoint(bounds.x + 8, bounds.y + 8) === element;
    });
  await expect.poll(hitsOutside).toBe(false);
  await guide.evaluate((element) => {
    (element as HTMLElement & { spotlight: object }).spotlight = {
      clickThrough: true,
    };
  });
  await expect.poll(hitsOutside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(origin).toBeFocused();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('WarTooltipGuide waits for its target and field nudges preserve typing', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fixture(
    page,
    '<label id="container" hidden style="margin:100px">Report name <input id="target"></label><war-tooltip-guide target="#target" nudge wait-for-target content="Include the date"></war-tooltip-guide>',
  );
  const guide = page.locator('war-tooltip-guide');
  await guide.evaluate((element) =>
    (element as HTMLElement & { show(): Promise<boolean> }).show(),
  );
  await expect(page.getByRole('tooltip')).toBeHidden();
  await page.locator('#container').evaluate((element) => {
    (element as HTMLElement).hidden = false;
  });
  await expect(page.getByRole('tooltip')).toContainText('Include the date');
  const field = page.getByRole('textbox', { name: 'Report name' });
  await field.fill('December');
  await expect(field).toHaveValue('December');
  await expect(field).toBeFocused();
  await expect(page.getByRole('tooltip')).toBeHidden();
});
