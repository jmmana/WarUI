import { mountGridDemo } from './_demo/index.js';
import { createFormAdapter, createMemoryForm } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createFormAdapter, createMemoryForm } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst library = createMemoryForm({ email: 'ada@example.com' }, {\n  email: (value) => Promise.resolve(String(value).includes('@') ? null : 'Enter an email'),\n});\nconst adapter = createFormAdapter(library);\nconst message = await adapter.editor('email').set('nope');\nconst dirty = adapter.isDirty(['email']);\nadapter.reset();\nconst pairs: [string, string][] = [\n  ['Library message', String(message)],\n  ['Dirty after edit', String(dirty)],\n  ['Dirty after reset', String(adapter.isDirty(['email']))],\n  ['Submit', (await adapter.submit()).valid ? 'valid' : 'invalid'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Form library integration for editing\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A14-F59',
  title: 'Form library integration for editing',
  description:
    'An adapter maps the editor contract to a form library so validation, dirty state and submit come from it.',
  expectedBehavior:
    'Messages and dirty state come from the library, async validators work, and submit uses the library flow.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createFormAdapter',
      description: 'Maps editors and submit to a form library.',
    },
    {
      kind: 'Function',
      name: 'createMemoryForm',
      description: 'Small in-memory library for demos.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const library = createMemoryForm(
      { email: 'ada@example.com' },
      {
        email: (value) =>
          Promise.resolve(
            String(value).includes('@') ? null : 'Enter an email',
          ),
      },
    );
    const adapter = createFormAdapter(library);
    const message = await adapter.editor('email').set('nope');
    const dirty = adapter.isDirty(['email']);
    adapter.reset();
    const pairs: [string, string][] = [
      ['Library message', String(message)],
      ['Dirty after edit', String(dirty)],
      ['Dirty after reset', String(adapter.isDirty(['email']))],
      ['Submit', (await adapter.submit()).valid ? 'valid' : 'invalid'],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Form library integration for editing',
    });
    void demo;
  },
} satisfies Example;
