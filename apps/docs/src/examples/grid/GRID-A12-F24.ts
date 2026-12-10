import { splitWritableColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { splitWritableColumns } from '@warlockcode/warui-core';\n\nconst { writable, refused } = splitWritableColumns(range, (c) => c !== 1);";

export default {
  featureId: 'GRID-A12-F24',
  title: 'Read-only and permission-aware range operations',
  description: 'Writes skip columns that are read only.',
  expectedBehavior: 'Writable columns are listed apart from refused ones.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'splitWritableColumns',
      description: 'Writes skip columns that are read only.',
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
      grid: createPeopleGrid(20),
      height: 240,
    });
    const out = demo.code('Result');
    const add = (label: string, run: () => string) =>
      demo.button(label, () => (out.textContent = `${label}: ${run()}`));
    add('Columns 0-3, column 1 read only', () =>
      JSON.stringify(
        splitWritableColumns(
          { startRow: 0, endRow: 0, startColumn: 0, endColumn: 3 },
          (c) => c !== 1,
        ),
      ),
    );
  },
} satisfies Example;
