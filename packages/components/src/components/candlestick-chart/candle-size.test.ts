import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { build } from 'vite';

const here = (file: string) =>
  fileURLToPath(new URL(file, import.meta.url)).replaceAll('\\', '/');

/** Bundles one import choice the way an app would and measures it. */
async function size(code: string): Promise<{ min: number; gzip: number }> {
  const dir = mkdtempSync(join(tmpdir(), 'war-size-'));
  const entry = join(dir, 'entry.ts');
  writeFileSync(entry, code);
  const result = await build({
    logLevel: 'silent',
    configFile: false,
    build: {
      write: false,
      minify: true,
      lib: { entry, formats: ['es'], fileName: 'out' },
    },
  });
  const out = (Array.isArray(result) ? result[0]! : result) as {
    output: { code: string }[];
  };
  const text = out.output.map((o) => o.code).join('');
  return { min: text.length, gzip: gzipSync(text).length };
}

/**
 * Import choices. The report is printed so a reviewer can read it; the
 * assertions keep the lighter choices lighter than the element.
 */
describe('import choices (CAND-A10-F12)', () => {
  it('measures what each choice costs', async () => {
    const choices = {
      'data helpers only': `export { resample, readCandles } from '${here('./candle-data.ts')}';`,
      'indicators only': `export { computeIndicator } from '${here('./candle-indicators.ts')}';`,
      'server rendering only': `export { renderCandlestickSvg } from '${here('./candle-static.ts')}';`,
      'the element': `export { WarCandlestickChart } from '${here('./war-candlestick-chart.ts')}';`,
    };
    const report: Record<string, { min: number; gzip: number }> = {};
    for (const [name, code] of Object.entries(choices))
      report[name] = await size(code);
    console.table(report);
    const element = report['the element']!.gzip;
    expect(report['data helpers only']!.gzip).toBeLessThan(element / 2);
    expect(report['indicators only']!.gzip).toBeLessThan(element / 2);
    expect(report['server rendering only']!.gzip).toBeLessThan(element / 2);
  }, 60_000);
});
