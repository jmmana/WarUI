import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cluster,
  correlation,
  fit,
  hull,
  scale,
  withBreaks,
} from './scatter-math.js';
import { WarScatterChart } from './war-scatter-chart.js';

const data = [
  { label: 'a', x: 1, y: 2 },
  { label: 'b', x: 2, y: 4 },
  { label: 'c', x: 3, y: 6 },
];

async function mount(props: Partial<WarScatterChart> = {}) {
  const element = new WarScatterChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('scatter math', () => {
  it('scales both ways', () => {
    const log = scale('log', [1, 100], [0, 200]);
    expect(log.to(10)).toBe(100);
    expect(log.from(100)).toBeCloseTo(10);
  });
  it('fits a line and measures it', () => {
    const points = data.map((d): [number, number] => [d.x, d.y]);
    expect(correlation(points)).toBeCloseTo(1);
    expect(fit(points, 'linear')!.predict(4)).toBeCloseTo(8);
  });
  it('encloses and clusters', () => {
    expect(
      hull([
        [0, 0],
        [2, 0],
        [1, 1],
        [0, 2],
        [2, 2],
      ]),
    ).toHaveLength(4);
    const own = cluster(
      [
        [0, 0],
        [1, 0],
        [10, 10],
        [11, 10],
      ],
      2,
    );
    expect(own[0]).toBe(own[1]);
    expect(own[0]).not.toBe(own[2]);
  });
});

describe('war-scatter-chart', () => {
  it('names points and counts the skipped ones', async () => {
    const chart = await mount({ data: [...data, { label: 'z', x: 1 }] });
    expect(chart.getItems()).toHaveLength(3);
    expect(chart.skippedCount).toBe(1);
    expect(
      chart.shadowRoot!.querySelector('.mark')!.getAttribute('aria-label'),
    ).toBe('a: x 1, y 2');
  });

  it('selects a range and reports statistics of it', async () => {
    const chart = await mount({ selectionMode: 'multiple' });
    chart.selectRange([1, 2], [0, 10]);
    expect(chart.selected).toEqual(['a', 'b']);
    expect(chart.stats(chart.selected).meanY).toBe(3);
  });

  it('zooms, resets, moves and undoes', async () => {
    const chart = await mount();
    chart.zoom(2);
    expect(chart.view?.x).toBeDefined();
    chart.resetView();
    expect(chart.view).toBeUndefined();
    chart.movePoint('a', 5, 5);
    await chart.updateComplete;
    expect(chart.getItems().find((i) => i.key === 'a')!.value).toBe(5);
    chart.undo();
    await chart.updateComplete;
    expect(chart.getItems().find((i) => i.key === 'a')!.value).toBe(2);
  });

  it('exports the shown points', async () => {
    const chart = await mount();
    expect(await chart.toCSV()).toContain('a,1,2');
  });
});

describe('axis breaks', () => {
  it('skips a range and maps it back', () => {
    const cut = withBreaks(
      'linear',
      [0, 100],
      [0, 100],
      [{ axis: 'y', from: 20, to: 80 }],
    );
    expect(cut.to(10)).toBe(25);
    expect(cut.to(50)).toBe(50);
    expect(cut.to(90)).toBe(75);
    expect(cut.from(75)).toBeCloseTo(90);
    expect(cut.from(25)).toBeCloseTo(10);
  });
  it('supports several breaks and leaves other kinds alone', () => {
    const two = withBreaks(
      'linear',
      [0, 100],
      [0, 100],
      [
        { axis: 'x', from: 10, to: 20 },
        { axis: 'x', from: 50, to: 60 },
      ],
    );
    expect(two.to(100)).toBe(100);
    expect(two.to(30)).toBeCloseTo(((30 - 10) / 80) * 100);
    expect(
      withBreaks('log', [1, 100], [0, 200], [{ axis: 'x', from: 2, to: 5 }]).to(
        10,
      ),
    ).toBe(100);
  });
  it('draws an announced mark and hides ticks inside the cut', async () => {
    const element = await mount({
      data: [...data, { label: 'far', x: 2, y: 500 }],
      axisBreaks: [{ axis: 'y', from: 20, to: 480 }],
    });
    const mark = element.shadowRoot!.querySelector('[part="axis-break"]')!;
    expect(mark.getAttribute('role')).toBe('img');
    expect(mark.getAttribute('aria-label')).toContain('20');
    const ticks = [
      ...element.shadowRoot!.querySelectorAll('[part="axis"] text'),
    ]
      .map((n) => n.textContent)
      .filter((t) => /^\d+$/.test(t));
    expect(ticks.some((t) => Number(t) > 20 && Number(t) < 480)).toBe(false);
  });
  it('reverses an axis', async () => {
    const element = await mount({ invertY: true });
    const [a, b] = ['a', 'c'].map((k) =>
      Number(
        element
          .shadowRoot!.querySelector(`.mark[data-key="${k}"] .shape`)!
          .getAttribute('d')!
          .split(/[ MLCZA]/)[1],
      ),
    );
    expect(a).toBeLessThan(b!);
  });
});

describe('large data', () => {
  const many = Array.from({ length: 5000 }, (_, i) => ({
    label: `p${i}`,
    x: i % 100,
    y: Math.floor(i / 100),
  }));
  const drawn = (e: WarScatterChart) =>
    e.shadowRoot!.querySelectorAll('.mark').length;
  it('draws at most maxPoints and says how detailed it is', async () => {
    const element = await mount({ data: many, maxPoints: 500 });
    expect(drawn(element)).toBeLessThanOrEqual(500);
    expect(element.detailStep).toBe(10);
  });
  it('adds detail when zoomed in', async () => {
    const element = await mount({ data: many, maxPoints: 500 });
    const before = drawn(element);
    element.view = { x: [0, 10], y: [0, 10] };
    await element.updateComplete;
    expect(element.detailStep).toBe(1);
    expect(drawn(element)).toBeGreaterThan(0);
    expect(drawn(element)).toBeLessThan(before);
  });
  it('keeps the data table of every point', async () => {
    const element = await mount({
      data: many,
      maxPoints: 100,
      table: 'visible',
    });
    expect(
      element.shadowRoot!.querySelectorAll('tbody tr').length,
    ).toBeGreaterThan(100);
  });
});

describe('tokens and strict policies', () => {
  it('exports the tokens with contrast data', async () => {
    const element = await mount({ theme: 'dark' });
    const css = await element.exportTokens('.chart');
    expect(css).toContain('--war-color-surface');
    expect(css).toContain('.chart');
    expect(css).toMatch(/contrast on-surface on surface: \d+\.\d\d:1/);
  });
  it('reports its style use and keeps the nonce', async () => {
    const element = await mount({ nonce: 'abc123' });
    const report = element.styleReport();
    expect(report.nonce).toBe('abc123');
    expect(report.styleElements).toBe(0);
  });
});

describe('writing modes', () => {
  it('turns the text parts and the vertical title', async () => {
    const element = await mount({
      table: 'visible',
      writingMode: 'vertical-rl',
      yTitle: 'Nota',
      textLineHeight: '2',
    });
    expect(element.style.lineHeight).toBe('2');
    expect(element.style.writingMode).toBe('');
    const table = element.shadowRoot!.querySelector<HTMLElement>('table')!;
    expect(table.style.writingMode).toBe('vertical-rl');
    const title = element.shadowRoot!.querySelector('.vertical-title')!;
    expect(title.getAttribute('style')).toContain('vertical-rl');
    expect(title.getAttribute('transform')).toBeNull();
    expect(element.shadowRoot!.querySelector('svg')!.style.writingMode).toBe(
      'horizontal-tb',
    );
  });
  it('keeps the rotated title in horizontal text', async () => {
    const element = await mount({ yTitle: 'Score' });
    expect(element.shadowRoot!.querySelector('.vertical-title')).toBeNull();
    expect(element.style.writingMode).toBe('');
  });
});

describe('framework test kit', () => {
  it('lists points and clicks one', async () => {
    const { warScatterTestKit: kit } = await import('./framework-test-kit.js');
    const element = await mount();
    await kit.waitForRender(element);
    expect(kit.pointKeys(element)).toEqual(['a', 'b', 'c']);
    expect((await kit.clickPoint(element, 'b'))?.key).toBe('b');
    await expect(kit.clickPoint(element, 'zzz')).rejects.toThrow('No point');
  });
});

describe('SCAT-A11-F06 lazy features', () => {
  type Importer = {
    importFeature: () => Promise<
      import('../chart-kit/chart-features.js').ChartExportFeature
    >;
  };

  afterEach(() => vi.restoreAllMocks());

  it('keeps the basic view unloaded and caches the real dynamic import', async () => {
    const chart = await mount();
    const importer = vi.spyOn(chart as unknown as Importer, 'importFeature');
    expect(chart.lazy).toBe(true);
    expect(chart.loadedFeatures).toEqual([]);
    expect(importer).not.toHaveBeenCalled();
    const first = await chart.loadFeature();
    expect(typeof first.toPng).toBe('function');
    expect(await chart.loadFeature()).toBe(first);
    expect(importer).toHaveBeenCalledTimes(1);
    expect(chart.loadedFeatures).toEqual(['export']);
  });

  it('announces a slow load politely and shares concurrent requests', async () => {
    const chart = await mount();
    const feature = await import('../bar-chart/bar-chart-export.js');
    let resolve!: (value: typeof feature) => void;
    const importer = vi
      .spyOn(chart as unknown as Importer, 'importFeature')
      .mockReturnValue(
        new Promise((done) => {
          resolve = done;
        }),
      );
    const first = chart.loadFeature();
    const second = chart.loadFeature();
    await chart.updateComplete;
    const placeholder = chart.shadowRoot!.querySelector('[part="feature"]');
    expect(placeholder?.getAttribute('role')).toBe('status');
    expect(placeholder?.textContent).toMatch(/load/i);
    expect(chart.shadowRoot!.querySelectorAll('.mark')).toHaveLength(3);
    resolve(feature);
    expect(await first).toBe(await second);
    await chart.updateComplete;
    expect(importer).toHaveBeenCalledTimes(1);
    expect(chart.shadowRoot!.querySelector('[part="feature"]')).toBeNull();
  });

  it.each(['rejection', 'throw'])(
    'falls back after an offline %s and allows retry',
    async (failure) => {
      const chart = await mount();
      const feature = await import('../bar-chart/bar-chart-export.js');
      const error = new Error('Offline');
      const importer = vi.spyOn(chart as unknown as Importer, 'importFeature');
      if (failure === 'throw')
        importer.mockImplementationOnce(() => {
          throw error;
        });
      else importer.mockRejectedValueOnce(error);
      importer.mockResolvedValue(feature);
      const notified = vi.fn();
      chart.addEventListener('war-feature-error', notified);
      await expect(chart.loadFeature()).rejects.toThrow('Offline');
      await chart.updateComplete;
      expect(chart.loadedFeatures).toEqual([]);
      expect(
        chart.shadowRoot!.querySelector('[part="feature"]')?.textContent,
      ).toMatch(/fail|unavailable|could not/i);
      expect(chart.shadowRoot!.querySelectorAll('.mark')).toHaveLength(3);
      expect(notified).toHaveBeenCalledTimes(1);
      await chart.loadFeature();
      await chart.updateComplete;
      expect(chart.loadedFeatures).toEqual(['export']);
      expect(chart.shadowRoot!.querySelector('[part="feature"]')).toBeNull();
    },
  );

  it('preloads when lazy is disabled initially or later', async () => {
    const eager = await mount({ lazy: false });
    await vi.waitFor(() => expect(eager.loadedFeatures).toEqual(['export']));
    const chart = await mount();
    chart.lazy = false;
    await chart.updateComplete;
    await vi.waitFor(() => expect(chart.loadedFeatures).toEqual(['export']));
  });
});
