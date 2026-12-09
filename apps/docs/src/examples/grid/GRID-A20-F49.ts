import {
  createGrid,
  createGridFromFile,
  type GeneratedColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = await createGridFromFile(file, { headerRow: true, inferTypes: true, maxRows: 1000 });
show(result.grid); save(result.getColumnDefs());`;
const samples: Record<string, string> = {
  sales:
    'Order,Date,Amount,Paid\nA-100,2026-01-05,120.5,yes\nA-101,2026-01-09,80,no\nA-102,2026-02-01,45.25,yes\nA-103,2026-02-14,300,yes\n',
  plain: 'alpha,1\nbeta,2\ngamma,3\n',
  broken: 'not a spreadsheet',
};

export default {
  featureId: 'GRID-A20-F49',
  title: 'Create a grid from an imported file',
  description:
    'Opens a CSV, JSON, NDJSON or Excel file and builds a new grid whose columns come from the header row and inferred types.',
  expectedBehavior:
    'Columns are named from the header (or Column 1, 2), typed from the data, and the generated definitions are shown as JSON; a bad file leaves an empty grid and an error.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createGridFromFile',
      description: 'Builds a grid and column definitions from a file.',
    },
    {
      kind: 'Method',
      name: 'getColumnDefs',
      description: 'Serializable column definitions of the created grid.',
    },
    {
      kind: 'Field',
      name: 'gridCreated',
      description: 'Callback with status, counts and the announcement text.',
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
      columns: [{ id: 'empty', field: 'empty', header: 'Open a file' }],
      label: 'Opened file',
      hideStatus: true,
      editable: [],
    });
    let header = true;
    let infer = true;
    let maxRows = 1000;
    const result = demo.output('Open result', 'No file opened', 'File');
    const code = demo.code('Generated column definitions', '[]');
    const open = async (file: File) => {
      const created = await createGridFromFile(file, {
        headerRow: header,
        inferTypes: infer,
        maxRows,
      });
      demo.setGrid(
        (created.status === 'created'
          ? created.grid
          : createGrid({
              rows: [],
              columns: [{ id: 'empty', field: 'empty', header: 'No data' }],
            })) as never,
      );
      demo.view.element
        .querySelector('[role="grid"]')
        ?.setAttribute('aria-label', file.name);
      result.value = created.message;
      code.textContent = JSON.stringify(
        created.getColumnDefs().map((c: GeneratedColumnDef) => ({
          header: c.header,
          type: c.type,
          ...(c.format && { format: c.format }),
        })),
        null,
        2,
      );
    };
    demo.toggle('Header row', true, (on) => {
      header = on;
    });
    demo.toggle('Infer types', true, (on) => {
      infer = on;
    });
    demo.input('Max rows', { type: 'number' }, (value) => {
      maxRows = Math.max(1, Number(value) || 1000);
    });
    demo.button('Open sales.csv', () =>
      open(new File([samples.sales ?? ''], 'sales.csv')),
    );
    demo.button('Open plain.csv', () =>
      open(new File([samples.plain ?? ''], 'plain.csv')),
    );
    demo.button('Open broken.xlsx', () =>
      open(new File([samples.broken ?? ''], 'broken.xlsx')),
    );
    demo.button('Choose file...', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,.json,.ndjson,.jsonl,.xlsx';
      input.onchange = async () => {
        const chosen = input.files?.[0];
        if (!chosen) return;
        await open(chosen);
      };
      input.click();
    });
  },
} satisfies Example;
