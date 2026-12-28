/** The formatting helpers of `core/i18n` (#2806), bundled and minified, in a browser. */
import { expect, test } from '@playwright/test';
import { build as buildWithEsbuild } from 'esbuild';
import { build as buildWithVite } from 'vite';

const ENTRY = 'packages/core/dist/i18n/index.js';

async function loadEsbuild(): Promise<string> {
  const out = await buildWithEsbuild({
    entryPoints: [ENTRY],
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
    logLevel: 'silent',
  });
  return out.outputFiles[0]!.text;
}

async function loadVite(): Promise<string> {
  const result = await buildWithVite({
    configFile: false,
    logLevel: 'silent',
    build: {
      write: false,
      modulePreload: false,
      rollupOptions: {
        input: ENTRY,
        preserveEntrySignatures: 'strict',
        output: { inlineDynamicImports: true },
      },
    },
  });
  const [{ output }] = [result].flat() as unknown as [
    { output: { code?: string; isEntry?: boolean }[] },
  ];
  return output.find((file) => file.isEntry)!.code!;
}

for (const [bundler, load] of [
  ['esbuild', loadEsbuild],
  ['Vite', loadVite],
] as const) {
  test(`${bundler}: writes values as each locale does`, async ({ page }) => {
    const code = await load();
    await page.route('**/bundled-i18n/**', (route) =>
      route.fulfill(
        route.request().url().endsWith('.js')
          ? { contentType: 'text/javascript', body: code }
          : { contentType: 'text/html', body: '<!doctype html><body></body>' },
      ),
    );
    await page.goto('/bundled-i18n/index.html');
    const result = await page.evaluate(async () => {
      const i18n = await import(/* @vite-ignore */ '/bundled-i18n/i18n.js');
      const now = Date.UTC(2026, 0, 1);
      const values: string[] = [
        i18n.formatNumber(1234.5, 'de'),
        i18n.formatCurrency(5, 'EUR', 'fr'),
        i18n.formatCompactNumber(1234, 'en').text,
        i18n.formatDate(now, 'en-GB', { timeZone: 'UTC' }),
        i18n.formatDate(NaN, 'en'),
        i18n.formatTime(now, 'en', {
          timeStyle: 'short',
          timeZone: 'UTC',
          hourCycle: 'h23',
        }),
        i18n.formatTimeDistance(now - 180_000, 'en', { now }),
        i18n.formatList(['A', 'B', 'C'], 'es'),
        i18n.formatUnit(5, 'kilometer', 'en'),
        ['z', 'ä', 'a'].sort((a, b) => i18n.compareText(a, b, 'sv')).join(''),
      ];
      return values.map((value) => value.replace(/\s/g, ' '));
    });
    expect(result).toEqual([
      '1.234,5',
      '5,00 €',
      '1.2K',
      '01/01/2026',
      '',
      '00:00',
      '3 minutes ago',
      'A, B y C',
      '5 km',
      'azä',
    ]);
  });
}
