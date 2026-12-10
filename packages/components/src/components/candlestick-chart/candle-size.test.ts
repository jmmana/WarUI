import { describe, expect, it } from 'vitest';

// vite and node are loaded without static imports so the node typings do not
// leak into the browser-typed component program (typecheck would break).
type ViteBuild = (options: unknown) => Promise<unknown>;
const viteId = 'vite';

const here = (file: string) =>
  new URL(file, import.meta.url).pathname.replaceAll('\\', '/');

async function gzipLength(text: string): Promise<number> {
  const stream = new Blob([text])
    .stream()
    .pipeThrough(new CompressionStream('gzip'));
  return (await new Response(stream).arrayBuffer()).byteLength;
}

/** Bundles one import choice the way an app would and measures it. */
async function size(code: string): Promise<{ min: number; gzip: number }> {
  const { build } = (await import(/* @vite-ignore */ viteId)) as {
    build: ViteBuild;
  };
  const entry = 'war-size-entry.ts';
  const result = await build({
    logLevel: 'silent',
    configFile: false,
    plugins: [
      {
        name: 'war-size-entry',
        resolveId: (id: string) => (id.endsWith(entry) ? id : null),
        load: (id: string) => (id.endsWith(entry) ? code : null),
      },
    ],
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
  return { min: text.length, gzip: await gzipLength(text) };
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
