import {
  createGrid,
  createStandardDataset,
  createScrollProfiler,
  scrollPatterns,
  type ScrollPattern,
  type ScrollProfileResult,
  type ScrollProfiler,
  type StandardRow,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, mountGridView } from './_demo/index.js';

const source = `const result = await scrollProfile({
  driver, scrollPattern: 'vertical', speedRowsPerSecond: 60,
  frameBudgetMs: 1000 / 60, durationMs: 5000,
});
console.log(result.p50, result.p95, result.percentOverBudget);`;

const ROW = 34;

export default {
  featureId: 'GRID-A28-F05',
  title: 'Scroll frame-time profiler',
  description:
    'Scripted scrolling on the standard dataset records frame times, dropped frames and long tasks.',
  expectedBehavior:
    'The grid scrolls automatically with a live sparkline. Afterwards a histogram, p50/p95, percent over budget and long-task count are shown.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'scrollProfile',
      description: 'Runs a scripted scroll and returns frame statistics.',
    },
    {
      kind: 'Property',
      name: 'scrollPattern',
      description: 'vertical, horizontal, diagonal or jump.',
    },
    {
      kind: 'Property',
      name: 'frameSamples',
      description: 'Per-frame durations in milliseconds.',
    },
    {
      kind: 'Property',
      name: 'longTaskSamples',
      description: 'Long tasks of 50 ms or more, or null when unavailable.',
    },
    {
      kind: 'Property',
      name: 'frameBudgetMs',
      description: 'Budget per frame used for the over-budget percentage.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const ds = createStandardDataset({ rows: 10000 });
    const grid = createGrid<StandardRow>({
      rows: ds.rows,
      columns: ds.columns,
      getRowId: (row) => row.id,
      batching: 'sync',
    });
    const demo = mountGridDemo<StandardRow>(target, {
      grid,
      label: 'Standard dataset',
      height: 260,
      selection: 'single',
      editable: [],
    });
    const doc = target.ownerDocument;
    const state: {
      pattern: ScrollPattern;
      speed: number;
      hz: number;
      seconds: number;
    } = {
      pattern: 'vertical',
      speed: 60,
      hz: 60,
      seconds: 5,
    };
    demo.select(
      'Scroll pattern',
      scrollPatterns.map((p) => [p, p] as [string, string]),
      (v) => (state.pattern = v as ScrollPattern),
      'vertical',
    );
    demo.input(
      'Scroll speed (rows per second)',
      { type: 'number', value: '60', min: '1' },
      (v) => {
        const n = Number(v);
        if (n > 0) state.speed = n;
      },
    );
    demo.select(
      'Frame budget',
      [
        ['60', '60 Hz'],
        ['90', '90 Hz'],
        ['120', '120 Hz'],
      ],
      (v) => (state.hz = Number(v)),
      '60',
    );
    demo.input(
      'Run duration (s)',
      { type: 'number', value: '5', min: '2', max: '20' },
      (v) => {
        const n = Number(v);
        if (n >= 2 && n <= 20) state.seconds = n;
      },
    );

    // The profiler scrolls the real grid above.
    const scroller = demo.view.gridElement;
    const area = demo.box('Reduced motion');
    area.hidden = true;

    const status = demo.output(
      'Profile status',
      'Not run yet',
      'Profile status',
    );
    const summary = demo.output('Profile summary', '', 'Profile summary');
    const results = demo.box('Frame times');
    const spark = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    spark.setAttribute('viewBox', '0 0 300 40');
    spark.setAttribute('width', '300');
    spark.setAttribute('height', '40');
    spark.setAttribute('aria-hidden', 'true');
    const line = doc.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', 'currentColor');
    line.setAttribute('stroke-width', '1');
    spark.append(line);
    results.append(spark);
    type Bin = { id: number; range: string; frames: number };
    const histogram = createGrid<Bin>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      rows: [],
      columns: [
        { id: 'range', field: 'range', header: 'Frame time (ms)', width: 180 },
        { id: 'frames', field: 'frames', header: 'Frames' },
      ],
    });
    const histogramHost = doc.createElement('div');
    demo.panel.before(histogramHost);
    mountGridView(histogramHost, histogram, {
      label: 'Frame time histogram',
      height: 220,
      selection: 'none',
      emptyText: 'Run the profile to see frame times',
    });

    const confirmBox = doc.createElement('div');
    confirmBox.setAttribute('role', 'alert');
    confirmBox.hidden = true;
    area.append(confirmBox);
    const ask = () =>
      new Promise<boolean>((resolve) => {
        area.hidden = false;
        confirmBox.hidden = false;
        const text = doc.createElement('span');
        text.textContent =
          'Reduced motion is preferred. Scripted scrolling will move the grid automatically. ';
        const yes = doc.createElement('button');
        yes.type = 'button';
        yes.className = 'wgd-btn';
        yes.textContent = 'Start scrolling anyway';
        const no = doc.createElement('button');
        no.type = 'button';
        no.className = 'wgd-btn';
        no.textContent = 'Cancel scrolling';
        const done = (v: boolean) => {
          area.hidden = true;
          confirmBox.hidden = true;
          confirmBox.replaceChildren();
          resolve(v);
        };
        yes.addEventListener('click', () => done(true));
        no.addEventListener('click', () => done(false));
        confirmBox.replaceChildren(text, yes, no);
        yes.focus();
      });

    let profiler: ScrollProfiler | undefined;
    const times: number[] = [];
    const show = (r: ScrollProfileResult) => {
      histogram.setRows(
        r.histogram.map((bin, id) => ({
          id,
          range: `${bin.fromMs.toFixed(1)} - ${Number.isFinite(bin.toMs) ? bin.toMs.toFixed(1) : 'more'}`,
          frames: bin.count,
        })),
      );
      const f = (n: number | undefined) =>
        n === undefined ? 'n/a' : n.toFixed(1);
      summary.value = `Frame time p50 ${f(r.p50)} ms, p95 ${f(r.p95)} ms, ${r.percentOverBudget.toFixed(1)}% over budget, long tasks: ${r.longTaskCount ?? 'unavailable'}, refresh rate: ${r.refreshRateHz ?? 'unknown'} Hz${r.refreshMismatch ? ' (differs from budget)' : ''}`;
      status.value =
        r.status === 'cancelled'
          ? 'Profile cancelled'
          : !r.valid
            ? 'Profile invalid: the tab was in the background'
            : r.status === 'stopped'
              ? 'Profile stopped'
              : 'Profile complete';
    };
    const run = demo.button(
      'Run profile',
      () => {
        times.length = 0;
        line.setAttribute('points', '');
        run.disabled = true;
        stop.disabled = false;
        status.value = 'Profiling…';
        profiler = createScrollProfiler({
          driver: {
            get maxTop() {
              return Math.max(0, scroller.scrollHeight - scroller.clientHeight);
            },
            get maxLeft() {
              return Math.max(0, scroller.scrollWidth - scroller.clientWidth);
            },
            setScroll(top, left) {
              scroller.scrollTop = top;
              scroller.scrollLeft = left;
            },
          },
          scrollPattern: state.pattern,
          speedRowsPerSecond: state.speed,
          rowHeight: ROW,
          frameBudgetMs: 1000 / state.hz,
          durationMs: state.seconds * 1000,
          prefersReducedMotion: () =>
            typeof matchMedia === 'function' &&
            matchMedia('(prefers-reduced-motion: reduce)').matches,
          confirmReducedMotion: ask,
          onFrame: (d) => {
            times.push(Math.min(d, 100));
            const last = times.slice(-100);
            line.setAttribute(
              'points',
              last
                .map(
                  (t, i) =>
                    `${(i * 3).toFixed(0)},${(40 - (t / 100) * 38).toFixed(1)}`,
                )
                .join(' '),
            );
          },
        });
        profiler
          .run()
          .then(show)
          .catch((error: unknown) => {
            status.value = `Profile failed: ${error instanceof Error ? error.message : String(error)}`;
          })
          .finally(() => {
            run.disabled = false;
            stop.disabled = true;
          });
      },
      { primary: true },
    );
    const stop = demo.button('Stop', () => profiler?.stop());
    stop.disabled = true;
  },
} satisfies Example;
