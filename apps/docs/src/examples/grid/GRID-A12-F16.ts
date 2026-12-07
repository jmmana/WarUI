import {
  createFillHandle,
  createGrid,
  seriesTypes,
  type SeriesType,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const fill = createFillHandle(grid, {
  fillHandle: { enabled: true, seriesDetection: true, locale: 'en' },
  getRanges, getValue, setValue,
});`;

const heads = ['Numbers', 'Dates', 'Weekdays', 'Items', 'Quarters'];

export default {
  featureId: 'GRID-A12-F16',
  title: 'Series detection',
  description: 'Fill the sample columns down and watch each pattern continue.',
  expectedBehavior:
    'Each sample continues its own pattern and the result is announced.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'fillHandle.seriesDetection',
      type: 'boolean',
      description: 'Continue detected patterns instead of copying.',
    },
    {
      kind: 'Option',
      name: 'fillHandle.detectors',
      type: 'SeriesType[]',
      description: 'Enabled detectors.',
    },
    {
      kind: 'Callback',
      name: 'onSeriesDetected',
      description: 'Fires once per detected series.',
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
    type Line = Record<string, string> & { id: string };
    let es = false;
    let detection = true;
    const enabled = new Set<SeriesType>(seriesTypes);
    let data: unknown[][] = [];
    const reset = () => {
      data = Array.from({ length: 6 }, () => Array<unknown>(5).fill(''));
      const seeds: unknown[][] = [
        [5, 10],
        ['2024-01-31', '2024-02-29'],
        es ? ['lunes', 'martes'] : ['Monday', 'Tuesday'],
        ['Item 1', 'Item 2'],
        ['Q1', 'Q2'],
      ];
      seeds.forEach((seed, c) =>
        seed.forEach((v, r) => {
          (data[r] as unknown[])[c] = v;
        }),
      );
    };
    const toRows = () =>
      data.map(
        (values, id) =>
          Object.fromEntries([
            ['id', String(id)],
            ...values.map((value, c) => [`c${c}`, String(value)]),
          ]) as Line,
      );
    reset();
    const api = createGrid<Line>({
      batching: 'sync',
      rows: toRows(),
      getRowId: (r) => r.id,
      columns: heads.map((header, i) => ({
        id: `c${i}`,
        field: `c${i}`,
        header,
      })),
    });
    const demo = mountGridDemo<Line>(target, {
      grid: api,
      label: 'Series samples',
      height: 280,
      selection: 'none',
      editable: [],
    });
    const status = demo.output(
      'Fill result',
      'Nothing filled yet',
      'Last fill',
    );
    const restart = () => {
      reset();
      api.setRows(toRows());
      status.value = 'Nothing filled yet';
    };
    demo.toggle('Series detection', true, (on) => {
      detection = on;
      restart();
    });
    for (const type of seriesTypes)
      demo.toggle(`Detector ${type}`, true, (on) => {
        if (on) enabled.add(type);
        else enabled.delete(type);
        restart();
      });
    demo.select(
      'Locale',
      [
        ['en', 'English'],
        ['es', 'Spanish'],
      ],
      (value) => {
        es = value === 'es';
        restart();
      },
    );
    demo.button('Fill down to row 6', () => {
      const fill = createFillHandle(api, {
        fillHandle: {
          enabled: true,
          axis: 'y',
          seriesDetection: detection,
          detectors: seriesTypes.filter((t) => enabled.has(t)),
          locale: es ? 'es' : 'en',
        },
        getRanges: () => [
          { startRow: 0, endRow: 1, startColumn: 0, endColumn: 4 },
        ],
        getValue: (r, c) => data[r]?.[c],
        setValue: (r, c, v) => {
          (data[r] as unknown[])[c] = v;
        },
      });
      if (fill.start()) {
        fill.move({ rowIndex: 5, columnIndex: 0 });
        const end = fill.end();
        api.setRows(toRows());
        status.value = end?.announcement ?? 'Nothing filled';
      }
      fill.dispose();
    });
  },
} satisfies Example;
