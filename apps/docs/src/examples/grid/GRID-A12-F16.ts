import {
  createFillHandle,
  createGrid,
  seriesTypes,
  type SeriesType,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'series',
      label: 'Series detection',
      type: 'checkbox',
      default: true,
    },
    ...seriesTypes.map((type) => ({
      name: `d${type}`,
      label: `Detector ${type}`,
      type: 'checkbox' as const,
      default: true,
    })),
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en',
      options: [
        { label: 'English', value: 'en' },
        { label: 'Spanish', value: 'es' },
      ],
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const es = values.locale === 'es';
    const data: unknown[][] = Array.from({ length: 6 }, () =>
      Array<unknown>(5).fill(''),
    );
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
    const api = createGrid<{ id: number }>({
      batching: 'sync',
      rows: data.map((_, id) => ({ id })),
      getRowId: (r) => r.id,
      columns: heads.map((header, i) => ({ id: `c${i}`, header })),
    });
    const detectors = seriesTypes.filter(
      (t: SeriesType) => values[`d${t}`] === true,
    );
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Fill result');
    status.textContent = 'Nothing filled yet';
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Series samples';
    const head = table.createTHead().insertRow();
    for (const h of heads) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      head.append(th);
    }
    const body = table.createTBody();
    const paint = () => {
      body.replaceChildren();
      for (const row of data) {
        const tr = body.insertRow();
        for (const v of row) tr.insertCell().textContent = String(v);
      }
    };
    paint();
    const fill = createFillHandle(api, {
      fillHandle: {
        enabled: true,
        axis: 'y',
        seriesDetection: values.series === true,
        detectors,
        locale: String(values.locale),
      },
      getRanges: () => [
        { startRow: 0, endRow: 1, startColumn: 0, endColumn: 4 },
      ],
      getValue: (r, c) => data[r]?.[c],
      setValue: (r, c, v) => {
        (data[r] as unknown[])[c] = v;
      },
    });
    const run = action(doc, 'Fill down to row 6', () => {
      if (!fill.start()) return;
      fill.move({ rowIndex: 5, columnIndex: 0 });
      const end = fill.end();
      paint();
      status.textContent = end?.announcement ?? 'Nothing filled';
    });
    target.append(run, status, table);
  },
} satisfies Example;
