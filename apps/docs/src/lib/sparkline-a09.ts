import type { WarSparkline } from '@warlockcode/warui';
import { check, choice, mirror, spark } from './sparkline-example.js';

const wave = (length: number) =>
  Array.from(
    { length },
    (_, i) =>
      Math.sin(i / (length / 40)) * 20 +
      (i % 11) +
      (i === length >> 1 ? 50 : 0),
  );
const stats = (element: WarSparkline) =>
  (element.constructor as unknown as typeof WarSparkline).renderStats;

export const f01 = spark({
  id: 'SPAR-A09-F01',
  title: 'Cost with many instances',
  expected:
    'Mounting more charts takes proportionally more time; one shared ResizeObserver watches them all.',
  controls: [choice('count', 'Instances', '100', ['10', '100', '400'])],
  async setup({ element, add, values, panel, doc }) {
    const grid = doc.createElement('div');
    grid.style.cssText =
      'display:flex;flex-wrap:wrap;gap:4px;max-block-size:12rem;overflow:auto';
    element.after(grid);
    const start = performance.now();
    const list = Array.from({ length: Number(values.count) }, () =>
      add({ size: 'sm' }, grid),
    );
    await Promise.all(list.map((chart) => chart.updateComplete));
    const time = performance.now() - start;
    panel('Timing').textContent =
      `${list.length} charts in ${time.toFixed(1)} ms (${(time / list.length).toFixed(2)} ms each)\nshared observer targets: ${stats(element).observed}`;
  },
});

export const f02 = spark({
  id: 'SPAR-A09-F02',
  title: 'Downsampling of long series',
  expected:
    'Drawn points stay capped and the spike survives; tooltips show original values.',
  controls: [
    choice('points', 'Points', '10000', ['1000', '10000', '100000']),
    choice('downsampleMethod', 'Method', 'minmax', [
      'lttb',
      'minmax',
      'average',
    ]),
  ],
  from: (v) => ({
    data: wave(Number(v.points)),
    downsampleMethod: v.downsampleMethod,
    maxPoints: 200,
    showMax: true,
  }),
  setup({ element, panel }) {
    mirror([element], panel('Cost'), () => {
      const m = element.getMetrics();
      return `${m.drawn} of ${m.points} points, ${(m.data + m.geometry).toFixed(1)} ms`;
    });
  },
});

export const f03 = spark({
  id: 'SPAR-A09-F03',
  title: 'Canvas or SVG choice',
  expected:
    'auto switches to canvas above the threshold; click events and picture stay the same.',
  controls: [
    choice('renderer', 'Renderer', 'auto', ['auto', 'svg', 'canvas']),
    choice('points', 'Points', '100', ['20', '100']),
  ],
  from: (v) => ({
    renderer: v.renderer,
    autoThreshold: 50,
    data: wave(Number(v.points)),
  }),
  setup({ element, panel }) {
    panel('Backend').textContent = element.shadowRoot!.querySelector('canvas')
      ? 'canvas'
      : 'svg';
  },
});

export const f04 = spark({
  id: 'SPAR-A09-F04',
  title: 'Lazy rendering off-screen',
  expected:
    'Only charts near the scroll area are drawn; scroll and the counter rises.',
  controls: [
    check('lazy', 'Lazy', true),
    choice('rootMargin', 'Margin', '0px', ['0px', '100px']),
  ],
  setup({ element, add, values, doc, target, panel }) {
    element.remove();
    const list = doc.createElement('div');
    list.style.cssText = 'block-size:10rem;overflow:auto;inline-size:16rem';
    target.append(list);
    const charts = Array.from({ length: 60 }, () => {
      const row = doc.createElement('div');
      list.append(row);
      return add(
        { lazy: values.lazy, rootMargin: values.rootMargin, placeholder: '…' },
        row,
      );
    });
    const out = panel('Drawn');
    const count = () => {
      if (!list.isConnected) return;
      out.textContent = `${charts.filter((c) => c.shadowRoot!.querySelector('path[part~="line"]')).length} of ${charts.length} drawn`;
      doc.defaultView!.setTimeout(count, 300);
    };
    count();
  },
});

export const f05 = spark({
  id: 'SPAR-A09-F05',
  title: 'Memory management and disposal',
  expected:
    'The instance count returns to its baseline after removal; dispose twice is harmless.',
  controls: [choice('count', 'Mount', '50', ['10', '50', '200'])],
  setup({ element, add, values, button, panel, doc }) {
    const box = doc.createElement('div');
    box.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px';
    element.after(box);
    const out = panel('Instances');
    const show = () =>
      (out.textContent = `live instances: ${stats(element).instances}, observed: ${stats(element).observed}`);
    button('Mount', async () => {
      const list = Array.from({ length: Number(values.count) }, () =>
        add({ size: 'sm', group: 'mem' }, box),
      );
      await Promise.all(list.map((c) => c.updateComplete));
      show();
    });
    button('Unmount', () => {
      box.replaceChildren();
      show();
    });
    button('dispose() twice', () => {
      element.dispose();
      element.dispose();
      show();
    });
    show();
  },
});

export const f06 = spark({
  id: 'SPAR-A09-F06',
  title: 'Resize and visibility observers',
  expected:
    'Drag the box: charts redraw once after the debounce; hidden charts stop drawing.',
  controls: [
    choice('resizeDebounce', 'Debounce (ms)', '300', ['0', '300']),
    check('hidden', 'Hide charts'),
  ],
  setup({ element, add, values, doc, target, panel }) {
    element.remove();
    const box = doc.createElement('div');
    box.style.cssText =
      'resize:horizontal;overflow:auto;inline-size:18rem;border:1px dashed';
    target.append(box);
    const charts = [0, 1, 2].map(() => {
      const chart = add(
        {
          resizeDebounce: Number(values.resizeDebounce),
          pauseHidden: true,
          size: '',
        },
        box,
      );
      chart.style.cssText += ';inline-size:100%';
      chart.hidden = values.hidden === true;
      return chart;
    });
    const out = panel('Renders');
    const show = () => {
      if (!box.isConnected) return;
      out.textContent = `renders: ${charts.map((c) => c.getMetrics().renders).join(', ')}; drawn paths: ${charts.map((c) => c.shadowRoot!.querySelectorAll('path').length).join(', ')}`;
      doc.defaultView!.setTimeout(show, 500);
    };
    show();
  },
});

export const f07 = spark({
  id: 'SPAR-A09-F07',
  title: 'Incremental streaming append',
  expected:
    'New points enter at the edge, old ones leave; pausing holds them and nothing is lost.',
  controls: [
    choice('rate', 'Every (ms)', '200', ['50', '200', '1000']),
    choice('windowSize', 'Window', '30', ['10', '30']),
  ],
  from: (v) => ({
    windowSize: Number(v.windowSize),
    streaming: true,
    data: [],
  }),
  setup({ element, values, button, panel, doc }) {
    const out = panel('Stream');
    const view = doc.defaultView!;
    let sent = 0;
    const timer = view.setInterval(() => {
      if (!element.isConnected) return view.clearInterval(timer);
      element.append(++sent);
      out.textContent = `sent ${sent}, shown ${element.shownPoints.length}, newest drawn ${element.shownPoints.at(-1)?.y ?? '-'}`;
    }, Number(values.rate));
    button('Pause / resume', () => (element.paused = !element.paused));
  },
});

export const f08 = spark({
  id: 'SPAR-A09-F08',
  title: 'Worker-based computation',
  expected:
    'With the worker on, downsampling runs off the main thread, reports progress and can be cancelled.',
  controls: [
    choice('size', 'Job size', '200000', ['20000', '200000', '1000000']),
    check('worker', 'Worker', true),
  ],
  setup({ element, values, button, log, panel }) {
    element.addEventListener('war-progress', (e) =>
      log(`progress ${(e as CustomEvent<{ done: number }>).detail.done}/1`),
    );
    const out = panel('Job');
    button('Run job', async () => {
      const data = wave(Number(values.size));
      const start = performance.now();
      element.worker = values.worker === true;
      element.maxPoints = 300;
      element.data = data;
      await element.whenIdle();
      out.textContent = `${element.getMetrics().drawn} points drawn after ${(performance.now() - start).toFixed(0)} ms; main thread data step ${element.getMetrics().data.toFixed(0)} ms`;
    });
    button('Cancel', () => element.cancel());
  },
});

export const f09 = spark({
  id: 'SPAR-A09-F09',
  title: 'Stable test hooks',
  expected:
    'getPointAt returns the same position for both renderers once whenIdle resolves.',
  controls: [choice('index', 'Point', '3', ['0', '3', '9'])],
  async setup({ element, add, values, panel }) {
    const other = add({ renderer: 'canvas' });
    await Promise.all([element.whenIdle(), other.whenIdle()]);
    const read = (c: WarSparkline) =>
      JSON.stringify(c.getPointAt(Number(values.index)));
    panel('Hooks').textContent =
      `svg    ${read(element)}\ncanvas ${read(other)}\n[data-testid="point-N"] is set on SVG bars and markers`;
  },
});

export const f10 = spark({
  id: 'SPAR-A09-F10',
  title: 'Deterministic rendering for snapshots',
  expected:
    'In test mode animations are off and two renders of the same data give the same checksum.',
  controls: [
    check('testMode', 'Test mode', true),
    choice('seed', 'Seed', '1', ['1', '42']),
  ],
  from: (v) => ({ testMode: v.testMode, seed: Number(v.seed), size: 'lg' }),
  async setup({ element, add, panel }) {
    const other = add({ testMode: element.testMode, seed: element.seed });
    // Let both boxes report their size before hashing the geometry.
    await new Promise((resolve) => setTimeout(resolve, 200));
    await Promise.all([element.whenIdle(), other.whenIdle()]);
    panel('Checksum').textContent =
      `${element.checksum()} / ${other.checksum()}`;
  },
});

export const f11 = spark({
  id: 'SPAR-A09-F11',
  title: 'Empty and error states',
  expected:
    'Each bad input shows its own state in the same box and logs war-data-error with the cause.',
  controls: [
    choice('quality', 'Data', 'invalid', [
      'good',
      'empty',
      'too short',
      'invalid',
      'custom',
    ]),
  ],
  from: (v) => ({
    minPoints: 3,
    data:
      v.quality === 'good'
        ? [1, 4, 2, 6]
        : v.quality === 'too short'
          ? [1, 2]
          : v.quality === 'invalid'
            ? ['a', 'b', 'c']
            : [],
    emptyTemplate: v.quality === 'custom' ? 'Nothing sold yet' : undefined,
  }),
  setup({ element, log, panel }) {
    element.addEventListener('war-data-error', (e) =>
      log((e as CustomEvent<{ cause: string }>).detail.cause),
    );
    mirror(
      [element],
      panel('Box'),
      () =>
        `${element.getBoundingClientRect().width}x${element.getBoundingClientRect().height} state=${element.shadowRoot!.querySelector<HTMLElement>('[part="plot"]')!.dataset['warState']}`,
    );
  },
});

export const f12 = spark({
  id: 'SPAR-A09-F12',
  title: 'Performance metrics API',
  expected:
    'getMetrics reports each step and, with marks on, performance marks appear in the browser timeline.',
  controls: [check('metricsMarks', 'Marks', true)],
  from: (v) => ({ metricsMarks: v.metricsMarks, data: wave(2000) }),
  setup({ element, button, panel }) {
    const out = panel('Metrics');
    const show = () => {
      const marks = performance
        .getEntriesByType('mark')
        .filter((m) => m.name.startsWith('war-sparkline:'));
      out.textContent = `${JSON.stringify(element.getMetrics(), (_, v: unknown) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))}\nperformance marks: ${marks.length}`;
    };
    show();
    button('Update data', async () => {
      element.data = wave(1000 + Math.round(Math.random() * 3000));
      await element.whenIdle();
      show();
    });
  },
});
