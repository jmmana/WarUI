import { exportNdjson, importNdjson } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const { table, errors } = await importNdjson(text, { onInvalid: 'skip' });
const file = await exportNdjson(grid, { output: 'string' });`;
const sample = [
  '{"id":9001,"name":"Ada Lovelace","age":36,"company":"Analytical"}',
  '',
  '{"id":9002,"name":"Grace Hopper","age":45,"company":"Navy","note":"extra field"}',
  'this line is not json',
  '{"id":9003,"name":"Alan Turing","age":41,"company":"Bletchley"}',
  '[1,2,3]',
].join('\n');

export default {
  featureId: 'GRID-A20-F47',
  title: 'NDJSON import and export',
  description:
    'Loads newline-delimited JSON, reports invalid lines with their numbers, and exports the grid one object per line.',
  expectedBehavior:
    'Valid lines become rows; invalid lines are listed and skipped, or stop the import; the export writes one row per line.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'importNdjson',
      description: 'Text or stream to a table plus line errors.',
    },
    {
      kind: 'Method',
      name: 'exportNdjson',
      description: 'One JSON object per line with the export column settings.',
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
    const grid = createPeopleGrid(5);
    const demo = mountGridDemo(target, { grid });
    let skip = true;
    const result = demo.output(
      'Import result',
      'Nothing loaded',
      'NDJSON import',
    );
    const errors = demo.log('Invalid lines');
    const out = demo.code('NDJSON export');
    demo.toggle('Skip invalid lines', true, (on) => {
      skip = on;
    });
    demo.button('Load sample NDJSON', async () => {
      errors.element.replaceChildren();
      try {
        const { table, errors: bad } = await importNdjson(sample, {
          onInvalid: skip ? 'skip' : 'fail',
          onError: (e) => errors.add(`Line ${e.line}: ${e.message}`),
        });
        const rows = table.rows.map((row) =>
          Object.fromEntries(table.headers.map((h, i) => [h, row[i]])),
        );
        grid.setRows(rows as never);
        result.value = `${rows.length} rows loaded, ${bad.length} invalid lines skipped`;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        errors.add(message);
        result.value = `Import failed: ${message}`;
      }
    });
    demo.button('Export NDJSON', async () => {
      const file = await exportNdjson(grid);
      out.textContent = file.text ?? '';
    });
  },
} satisfies Example;
