/** LINE-A04 F08 to F13: bands, linked series, targets and thresholds. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import {
  findAll,
  mountFill,
  pathsOf,
  readRows,
} from './__fixtures__/mount-fill.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const rangeOf = (more: object = {}) => ({
  id: 'r',
  type: 'range',
  lowKey: 'lo',
  highKey: 'hi',
  ...more,
});

describe('LINE-A04-F08 to F10 bands', () => {
  it('closes one polygon per continuous stretch, from any keys', async () => {
    const chart = await mountFill({
      data: readRows([3, 6, null, 2, 5]),
      series: [rangeOf()],
    });
    const [d] = pathsOf(chart, 'path.band');
    expect(d!.match(/M/g)).toHaveLength(2);
    expect(d!.match(/Z/g)).toHaveLength(2);
  });

  it('gives a range the paint options of an area', async () => {
    const chart = await mountFill({
      series: [
        rangeOf({ area: { opacity: 0.5, color: 'var(--war-color-danger)' } }),
      ],
    });
    const [band] = findAll(chart, 'path.band');
    expect(band!.getAttribute('fill-opacity')).toBe('0.5');
    expect(band!.getAttribute('fill')).toContain('--war-color-danger');
  });

  it('keeps a linked band under its line and hides both together', async () => {
    const chart = await mountFill({
      series: [
        { id: 'a', yField: 'a', color: 'var(--war-color-primary)' },
        rangeOf({ linkedTo: 'a' }),
      ],
    });
    const [band] = findAll(chart, 'path.band');
    const [line] = findAll(chart, 'path.line');
    expect(band!.getAttribute('fill')).toContain('--war-color-primary');
    expect(
      band!.compareDocumentPosition(line!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(findAll(chart, '.legend li[data-series]')).toHaveLength(1);
    findAll(chart, '.legend-item')[0]!.dispatchEvent(new MouseEvent('click'));
    await chart.updateComplete;
    expect(findAll(chart, 'path.band')).toHaveLength(0);
    expect(findAll(chart, 'path.line')).toHaveLength(0);
  });

  it('draws five intervals, widest first and clearest last', async () => {
    const data = readRows([10, 12, 11]).map((row) =>
      Object.fromEntries<unknown>([
        ...Object.entries(row),
        ...[1, 2, 3, 4, 5].flatMap<[string, unknown]>((n) => [
          [`l${n}`, row.a! - n],
          [`h${n}`, row.a! + n],
        ]),
      ]),
    );
    const intervals = [2, 5, 1, 4, 3].map((n) => ({
      lowKey: `l${n}`,
      highKey: `h${n}`,
      label: `${n}`,
    }));
    const chart = await mountFill({
      data,
      series: [{ yField: 'a', intervals }],
    });
    const bands = findAll(chart, 'path.band');
    expect(bands).toHaveLength(5);
    const opacities = bands.map((b) => Number(b.getAttribute('fill-opacity')));
    expect(opacities).toEqual([...opacities].sort((x, y) => x - y));
    expect(new Set(opacities).size).toBe(5);
  });
});

describe('LINE-A04-F11 to F13 computed bands, targets and thresholds', () => {
  it('takes separate lower and upper spreads', async () => {
    const data = readRows([10, 12, 11]).map((r) => ({ ...r, d: 1, u: 3 }));
    const draw = async (compute: object) =>
      pathsOf(
        await mountFill({
          data,
          series: [{ yField: 'a', band: { compute } }],
        }),
        'path.band',
      );
    expect(
      await draw({ lowerSpreadKey: 'd', upperSpreadKey: 'u' }),
    ).not.toEqual(await draw({ spreadKey: 'd' }));
  });

  it('fills under both lines between two series', async () => {
    const chart = await mountFill({
      series: [
        { id: 'a', yField: 'a', area: { between: 'b' } },
        { id: 'b', yField: 'b' },
      ],
    });
    const [fill] = findAll(chart, 'path.area');
    for (const line of findAll(chart, 'path.line'))
      expect(
        fill!.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
  });

  it('splits at a number threshold, between the points', async () => {
    const chart = await mountFill({
      data: readRows([2, 8]),
      series: [
        {
          yField: 'a',
          area: {
            threshold: 5,
            positiveColor: 'var(--war-color-success)',
            negativeColor: 'var(--war-color-danger)',
          },
          negativeStrokeColor: 'var(--war-color-danger)',
        },
      ],
    });
    const html = chart.shadowRoot!.innerHTML;
    expect(html).toContain('--war-color-success');
    expect(html).toContain('--war-color-danger');
  });
});
