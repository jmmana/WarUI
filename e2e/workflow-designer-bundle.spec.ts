/**
 * `war-workflow-designer` as an app gets it: bundled from its own entry, tree
 * shaken and minified, lazy code in separate chunks, by esbuild and by Vite.
 */
import { expect, test, type Page } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

type Designer =
  import('../packages/components/src/components/workflow-designer/war-workflow-designer.js').WarWorkflowDesigner;

const ENTRY =
  'packages/components/dist/components/workflow-designer/war-workflow-designer.js';
const FEATURE = (name: string) => `workflow-designer/features/${name}.js`;

interface App {
  files: Map<string, string>;
  chunk: (feature: string) => string;
}

async function loadEsbuildApp(): Promise<App> {
  const out = await buildWithEsbuild({
    entryPoints: [ENTRY],
    bundle: true,
    splitting: true,
    minify: true,
    format: 'esm',
    outdir: 'app',
    write: false,
    metafile: true,
    logLevel: 'silent',
  });
  const files = new Map(
    out.outputFiles.map((file) => [file.path.split('/').at(-1)!, file.text]),
  );
  const chunk = (feature: string) =>
    Object.entries(out.metafile.outputs)
      .find(([, output]) => output.entryPoint?.endsWith(FEATURE(feature)))![0]
      .split('/')
      .at(-1)!;
  return { files, chunk };
}

interface Built {
  fileName: string;
  code?: string;
  isEntry?: boolean;
  facadeModuleId?: string | null;
}

async function loadViteApp(): Promise<App> {
  const result = await buildWithVite({
    configFile: false,
    base: './',
    logLevel: 'silent',
    build: {
      write: false,
      modulePreload: false,
      rollupOptions: { input: ENTRY, preserveEntrySignatures: false },
    },
  });
  const [{ output }] = [result].flat() as unknown as [{ output: Built[] }];
  const files = new Map(
    output.flatMap((file) =>
      file.code === undefined ? [] : [[file.fileName, file.code] as const],
    ),
  );
  files.set(
    'war-workflow-designer.js',
    `import './${output.find((file) => file.isEntry)!.fileName}';`,
  );
  const chunk = (feature: string) =>
    output.find((file) => file.facadeModuleId?.endsWith(FEATURE(feature)))!
      .fileName;
  return { files, chunk };
}

const FLOW = {
  steps: [
    { id: 's', type: 'start' },
    { id: 'a', type: 'action', label: 'Review' },
    { id: 'e', type: 'end' },
  ],
  connections: [
    { id: '1', from: 's', to: 'a' },
    { id: '2', from: 'a', to: 'e' },
  ],
};

interface Gate {
  fail?: string | undefined;
  hold?: { chunk: string; until: Promise<void> } | undefined;
}

/** Opens an empty page, imports the bundled element and mounts a flow. */
async function open(page: Page, app: App, gate: Gate): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/bundled-app/**', async (route) => {
    const name = new URL(route.request().url()).pathname.split(
      '/bundled-app/',
    )[1]!;
    if (name === 'index.html')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="en"><body></body></html>',
      });
    if (name === gate.fail) return route.abort();
    if (name === gate.hold?.chunk) await gate.hold.until;
    return route.fulfill({
      contentType: 'text/javascript',
      body: app.files.get(name)!,
    });
  });
  await page.goto('/bundled-app/index.html');
  await page.evaluate(async (value) => {
    await import(/* @vite-ignore */ '/bundled-app/war-workflow-designer.js');
    const element = document.createElement('war-workflow-designer');
    element.style.width = '1100px';
    Object.assign(element, { view: 'canvas', value });
    document.body.append(element);
  }, FLOW);
  return errors;
}

const designer = (page: Page) => page.locator('war-workflow-designer');
const cards = (page: Page) => designer(page).locator('.card');
const button = (page: Page, name: string) =>
  designer(page).getByRole('button', { name, exact: true });
/** Where the flow's space and a button the user may be pointing at are. */
const places = async (page: Page) => ({
  main: await designer(page).locator('.main').boundingBox(),
  view: await button(page, 'Outline').boundingBox(),
});

for (const [bundler, load] of [
  ['esbuild', loadEsbuildApp],
  ['Vite', loadViteApp],
] as const)
  test.describe(`${bundler} production bundle`, () => {
    let app: App;
    test.beforeAll(async () => {
      app = await load();
    });

    test('draws the canvas, adds a step, undoes, edits and validates', async ({
      page,
    }) => {
      const errors = await open(page, app, {});
      await expect(cards(page)).toHaveCount(3);
      await expect(cards(page).nth(1)).toBeVisible();
      expect((await cards(page).nth(1).boundingBox())!.width).toBeGreaterThan(
        50,
      );
      await designer(page).locator('.palette-item[data-type="action"]').click();
      await expect(cards(page)).toHaveCount(4);
      await button(page, 'Undo').click();
      await expect(cards(page)).toHaveCount(3);
      await cards(page).filter({ hasText: 'Review' }).click();
      await expect(designer(page).locator('[part="properties"]')).toBeVisible();
      await expect(designer(page).locator('[part="problems"]')).toContainText(
        'No problems',
      );
      await button(page, 'Delete').click();
      await expect(cards(page)).toHaveCount(2);
      expect(errors).toEqual([]);
    });

    test('renames, keeps a transaction, reads the history, cuts and pastes', async ({
      page,
    }) => {
      const errors = await open(page, app, {});
      await expect(
        designer(page).locator('.palette-item').first(),
      ).toBeVisible();
      await designer(page).evaluate((node: Designer) => {
        node.options = { labelEditing: { enabled: true } };
      });
      await cards(page).filter({ hasText: 'Review' }).dblclick();
      const field = designer(page).locator('.label-field');
      await field.fill('Check');
      await field.press('Enter');
      await expect(cards(page).filter({ hasText: 'Check' })).toHaveCount(1);
      await designer(page).evaluate((node: Designer) =>
        node.transaction('Two steps', async () => {
          await node.addStep('action', { after: 'a' });
          await node.addStep('action', { after: 'a' });
        }),
      );
      await expect(cards(page)).toHaveCount(5);
      const labels = await designer(page).evaluate((node: Designer) =>
        node.getHistory().map((entry) => entry.label),
      );
      expect(labels).toEqual(['Rename node', 'Two steps']);
      await designer(page).evaluate((node: Designer) => {
        node.selectedIds = ['a'];
        return node.cut();
      });
      await expect(cards(page)).toHaveCount(4);
      await button(page, 'Paste').click();
      await expect(cards(page)).toHaveCount(5);
      expect(errors).toEqual([]);
    });

    test('asks which bridges to keep, and marks detached ends', async ({
      page,
    }) => {
      const errors = await open(page, app, {});
      await expect(
        designer(page).locator('.palette-item').first(),
      ).toBeVisible();
      await designer(page).evaluate((node: Designer) => {
        node.options = {
          danglingEdgePolicy: 'bridge',
          bridgeStrategy: 'prompt',
        };
        node.value = {
          steps: ['p', 'q', 'x', 'y'].map((id) => ({
            id,
            type: 'action',
            label: id,
          })),
          connections: [
            { id: '1', from: 'p', to: 'x' },
            { id: '2', from: 'q', to: 'x' },
            { id: '3', from: 'x', to: 'y' },
          ],
        };
        void node.deleteElements(['x']);
      });
      const dialog = designer(page).locator('dialog');
      await expect(dialog).toBeVisible();
      await dialog.getByRole('checkbox').nth(1).uncheck();
      await dialog.getByRole('button', { name: 'Delete' }).click();
      await expect(dialog).toHaveCount(0);
      await expect(cards(page)).toHaveCount(3);
      await expect(designer(page).locator('.link')).toHaveCount(1);
      await designer(page).evaluate((node: Designer) =>
        node.deleteElements(['y'], { policy: 'detach' }),
      );
      await expect(designer(page).locator('.card.missing')).toBeVisible();
      await expect(
        designer(page).getByRole('img', { name: /no target/ }),
      ).toBeVisible();
      expect(errors).toEqual([]);
    });

    test('selects with clicks, keys and methods', async ({ page }) => {
      const errors = await open(page, app, {});
      await expect(cards(page)).toHaveCount(3);
      const selection = () =>
        designer(page).evaluate((node: Designer) => node.getSelection());
      const first = await cards(page).nth(0).getAttribute('data-place');
      const last = await cards(page).nth(2).getAttribute('data-place');
      await cards(page).nth(0).click();
      await cards(page)
        .nth(2)
        .click({ modifiers: ['Shift'] });
      await expect.poll(selection).toEqual([first, last]);
      await expect(designer(page).locator('.selection-status')).toHaveText(
        '2 selected',
      );
      await designer(page).evaluate((node: Designer) => node.invertSelection());
      await expect.poll(selection).not.toContain(first);
      await page.keyboard.press('Escape');
      await expect.poll(selection).toEqual([]);
      await button(page, 'Select all').click();
      await expect.poll(async () => (await selection()).length).toBe(5);
      expect(errors).toEqual([]);
    });

    test('drags a step, undoes the move and pastes a copy', async ({
      page,
    }) => {
      const errors = await open(page, app, {});
      await expect(cards(page)).toHaveCount(3);
      const review = cards(page).nth(1);
      const id = await review.getAttribute('data-place');
      const getPosition = () =>
        designer(page).evaluate(
          (node: Designer, step) =>
            node.value.steps.find((item) => item.id === step)?.position ?? null,
          id,
        );
      await expect(
        designer(page).locator('.palette-item').first(),
      ).toBeVisible();
      const box = (await review.boundingBox())!;
      await page.mouse.move(box.x + 30, box.y + 10);
      await page.mouse.down();
      await page.mouse.move(box.x + 130, box.y + 60, { steps: 5 });
      await page.mouse.up();
      await expect.poll(getPosition).not.toBeNull();
      await designer(page).evaluate((node: Designer) => node.undo());
      await expect.poll(getPosition).toBeNull();
      await review.click();
      await designer(page).evaluate(async (node: Designer) => {
        await node.copy();
        await node.paste();
      });
      await expect(cards(page)).toHaveCount(4);
      expect(errors).toEqual([]);
    });

    test('nudges, draws a rectangle and walks with the keyboard', async ({
      page,
    }) => {
      const errors = await open(page, app, {});
      await expect(
        designer(page).locator('.palette-item').first(),
      ).toBeVisible();
      const selection = () =>
        designer(page).evaluate((node: Designer) => node.getSelection());
      const focused = () =>
        designer(page).evaluate((node: Designer) => node.focusedId);
      await designer(page).evaluate((node: Designer) => {
        node.options = { marquee: true, navigationMode: 'graph-order' };
      });
      const main = (await designer(page).locator('.main').boundingBox())!;
      await page.mouse.move(main.x + 8, main.y + 60);
      await page.mouse.down();
      await page.mouse.move(main.x + main.width - 8, main.y + main.height - 8, {
        steps: 5,
      });
      await page.mouse.up();
      await expect
        .poll(async () => (await selection()).length)
        .toBeGreaterThan(1);
      await designer(page).evaluate((node: Designer) => node.focus('a'));
      await expect.poll(focused).toBe('a');
      await page.keyboard.press('ArrowDown');
      await expect.poll(focused).toBe('e');
      await page.keyboard.press('Alt+ArrowRight');
      await expect
        .poll(() =>
          designer(page).evaluate((node: Designer) =>
            node.value.steps.every((step) => step.position !== undefined),
          ),
        )
        .toBe(true);
      expect(errors).toEqual([]);
    });

    for (const feature of ['canvas', 'editing']) {
      test(`nothing moves while the ${feature} code is on its way`, async ({
        page,
      }) => {
        let release!: () => void;
        const until = new Promise<void>((done) => (release = done));
        await open(page, app, { hold: { chunk: app.chunk(feature), until } });
        await expect(button(page, 'Outline')).toBeVisible();
        await expect(designer(page).locator('[part="problems"]')).toBeVisible();
        await expect(designer(page).locator('.outline-step')).toHaveCount(0);
        const before = await places(page);
        release();
        await expect(cards(page)).toHaveCount(3);
        await expect(
          designer(page).locator('.palette-item').first(),
        ).toBeVisible();
        expect(await places(page)).toEqual(before);
      });

      test(`Retry after a failed download of the ${feature} code`, async ({
        page,
      }) => {
        const gate: Gate = { fail: app.chunk(feature) };
        await open(page, app, gate);
        await expect(button(page, 'Retry')).toBeVisible();
        if (feature === 'canvas')
          await expect(designer(page).locator('.outline-step')).toHaveCount(3);
        gate.fail = undefined;
        await button(page, 'Retry').click();
        await expect(cards(page)).toHaveCount(3);
        await expect(
          designer(page).locator('.palette-item').first(),
        ).toBeVisible();
        await expect(button(page, 'Retry')).toHaveCount(0);
      });
    }
  });
