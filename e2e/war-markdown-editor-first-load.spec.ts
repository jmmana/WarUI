/**
 * What the first load leaves out, proven from the component entry alone: the
 * styles of the panes, the highlight and the help, and the scroll position of a
 * rendered pane, all arrive with the code that needs them.
 */
import { expect, test } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

const ENTRY = 'packages/components/dist/components/markdown-editor/war-markdown-editor.js';
const VALUE = Array.from({ length: 30 }, (_, i) => `## Part ${i}\n\n> Quoted text.\n\nMore text.\n`).join('\n');

/** The bundled files by name, and the one a page imports. */
type App = { files: Map<string, string>; entry: string };

async function loadEsbuildApp(): Promise<App> {
  const out = await buildWithEsbuild({ entryPoints: [ENTRY], bundle: true, splitting: true, minify: true, format: 'esm', outdir: 'app', write: false, logLevel: 'silent' });
  return { files: new Map(out.outputFiles.map((file) => [file.path.split('/').at(-1)!, file.text])), entry: 'war-markdown-editor.js' };
}

async function loadViteApp(): Promise<App> {
  const result = await buildWithVite({
    configFile: false,
    base: './',
    logLevel: 'silent',
    build: { write: false, modulePreload: false, rollupOptions: { input: ENTRY, preserveEntrySignatures: false } },
  });
  const [{ output }] = [result].flat() as unknown as [{ output: { fileName: string; code?: string; isEntry?: boolean }[] }];
  const files = new Map(output.flatMap((file) => (file.code === undefined ? [] : [[file.fileName, file.code] as const])));
  return { files, entry: output.find((file) => file.isEntry)!.fileName };
}

for (const [bundler, load] of [['esbuild', loadEsbuildApp], ['Vite', loadViteApp]] as const)
  test(`bundled with ${bundler}, the parts loaded later keep their looks and work`, async ({ page }) => {
    const app = await load();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/bundled-app/**', (route) => {
      const name = new URL(route.request().url()).pathname.split('/bundled-app/')[1]!;
      return name === 'index.html'
        ? route.fulfill({ contentType: 'text/html', body: `<!doctype html><title>app</title><body><script type="module" src="./${app.entry}"></script>` })
        : route.fulfill({ contentType: 'text/javascript', body: app.files.get(name) ?? '' });
    });
    await page.goto('/bundled-app/index.html');
    await page.evaluate(async (value) => {
      await customElements.whenDefined('war-markdown-editor');
      const editor = document.createElement('war-markdown-editor') as HTMLElement & Record<string, any>;
      Object.assign(editor, { mode: 'split', label: 'Notes', sourceHighlighting: true, value });
      editor.style.cssText = 'display:block;height:300px;width:800px';
      document.body.append(editor);
    }, VALUE);
    const editor = page.locator('war-markdown-editor');
    await expect(editor.locator('.preview blockquote').first()).toHaveCSS('border-left-width', '3px');
    await expect(editor.locator('.preview')).toHaveCSS('padding-left', '12px');
    await expect(editor.locator('.hl .t-heading').first()).toHaveCSS('font-weight', '700');
    await editor.evaluate((element: any) => element.openShortcutHelp());
    await expect(editor.locator('.help dt').first()).toHaveCSS('font-weight', '600');
    await expect(editor.locator('.help')).toContainText('Undo');
    await expect(editor.locator('.help')).toHaveAttribute('aria-label', 'Keyboard shortcuts');
    await editor.evaluate((element: any) => element.closeShortcutHelp());

    await editor.evaluate((element: any) => (element.mode = 'preview'));
    await expect(editor.locator('.preview h2').first()).toBeVisible();
    await editor.evaluate((element: any) => element.setScrollState({ line: 60 }));
    const state = await editor.evaluate((element: any) => element.getScrollState());
    expect(state.top).toBeGreaterThan(0);
    expect(Math.abs(state.line - 60)).toBeLessThanOrEqual(2);
    const html = await editor.evaluate((element: any) => element.getPreviewHtml({ inlineStyles: true, standalone: true }));
    for (const rule of ['.t-heading', '.war-admonition', '.help dt', '.status']) expect(html).toContain(rule);
    expect(errors).toEqual([]);
  });
