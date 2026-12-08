import {
  attachFileDrop,
  type GridFileDropHandle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const sampleCsv =
  'Id,Name,Age,Company\n1,Ada Lovelace,36,Analytical\n2,Grace Hopper,45,Navy\n3,Alan Turing,41,Bletchley\n';
const source = `const drop = attachFileDrop(grid, container, { accept: ['.csv'], maxSize: 1048576 });
grid.on('fileDrop', (event) => { /* event.preventDefault() to take over */ });`;
const types: readonly (readonly [string, string, string[]])[] = [
  ['csv', 'CSV', ['.csv', 'text/csv']],
  ['json', 'JSON', ['.json', 'application/json']],
  ['xlsx', 'Excel', ['.xlsx']],
];

export default {
  featureId: 'GRID-A20-F28',
  title: 'Load data by dropping a file',
  description:
    'An empty grid with a drop zone and a Browse button that loads CSV, JSON or Excel files through the import pipeline.',
  expectedBehavior:
    'Dropping a CSV loads rows; a wrong type shows an error and keeps the data; the Browse button opens a file picker.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachFileDrop',
      description: 'Renders the drop zone over a grid.',
    },
    {
      kind: 'Event',
      name: 'fileDrop',
      description: 'Cancelable event with the dropped file.',
    },
    {
      kind: 'Field',
      name: 'parseFile',
      description: 'Hook that replaces built-in parsing.',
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
    const demo = mountGridDemo(target, {
      data: [],
      label: 'Dropped people',
      hideStatus: true,
      editable: [],
      gridOptions: { getRowId: (row: { id: number }) => String(row.id) },
    });
    const { grid } = demo;
    const enabled = new Set(['csv', 'json', 'xlsx']);
    let maxSize = 1048576;
    let custom = false;
    let handle: GridFileDropHandle | undefined;
    const result = demo.output(
      'File drop result',
      'No file loaded',
      'Last load',
    );
    const log = demo.log('File drop log');
    const accept = () =>
      types.filter(([id]) => enabled.has(id)).flatMap(([, , a]) => a);
    handle = attachFileDrop(grid, demo.view.element, {
      accept: accept(),
      maxSize,
      onLoaded: (s, file) => {
        result.value = `${file.name}: ${s.inserted} rows inserted`;
        log.add(`loaded ${file.name}`);
      },
      onRejected: (r) => {
        result.value = `Rejected: ${r.code}`;
        log.add(`rejected ${r.code}`);
      },
    });
    const apply = () =>
      handle?.update({
        accept: accept(),
        maxSize,
        parseFile: custom
          ? async (file) => {
              const text = await file.text();
              return text
                .split(/\r?\n/u)
                .filter(Boolean)
                .map((line, i) => {
                  const [name = '', age = '0', company = ''] = line.split(';');
                  return {
                    id: 1000 + i,
                    name,
                    age: Number(age),
                    company,
                  } as never;
                });
            }
          : undefined,
      });
    for (const [id, label] of types)
      demo.toggle(`Accept ${label}`, true, (on) => {
        if (on) enabled.add(id);
        else enabled.delete(id);
        apply();
      });
    demo.select(
      'Max size',
      [
        ['1024', '1 KB'],
        ['1048576', '1 MB'],
        ['10485760', '10 MB'],
      ],
      (value) => {
        maxSize = Number(value);
        apply();
      },
      '1048576',
    );
    demo.toggle('Custom parser (name;age;company lines)', false, (on) => {
      custom = on;
      apply();
    });
    demo.button('Load sample CSV', () => {
      void handle?.loadFile(
        new File([sampleCsv], 'sample.csv', { type: 'text/csv' }),
      );
    });
    grid.on('fileDrop', (e) => log.add(`fileDrop ${e.file.name}`));
  },
} satisfies Example;
