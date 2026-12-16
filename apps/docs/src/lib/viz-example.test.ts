import { describe, expect, it } from 'vitest';
import { SOURCE_ITEMS, vizSource } from './viz-example.js';

const config = { tag: 'war-line-chart', name: 'WarLineChart' };
const point = (i: number) => ({
  time: new Date(Date.UTC(2025, 0, 1) + i * 6e4).toISOString(),
  value: i,
});

describe('vizSource', () => {
  it('inlines a short series whole', () => {
    const data = Array.from({ length: 30 }, (_, i) => point(i));
    const html = vizSource(config, 'html', { data });
    expect(html).toContain(`element.data = ${JSON.stringify(data)};`);
    expect(html).not.toContain('items of the example');
  });

  it('shows only the first items of a long series in every framework', () => {
    const data = Array.from({ length: 60_000 }, (_, i) => point(i));
    const first = JSON.stringify(data.slice(0, SOURCE_ITEMS));
    const html = vizSource(config, 'html', { data });
    expect(html).toContain(
      `// The first ${SOURCE_ITEMS} of the 60000 items of the example.`,
    );
    expect(html).toContain(`element.data = ${first};`);
    for (const frame of ['react', 'vue', 'angular'] as const) {
      const source = vizSource(config, frame, { data });
      expect(source).toContain(first.replaceAll('"', "'"));
      expect(source.length).toBeLessThan(first.length + 500);
    }
  });
});
