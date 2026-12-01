import {
  createGridFromConfig,
  validateConfig,
  type GridConfig,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

type Row = Record<string, string | number>;

const source = `const config = { schemaVersion: 1, columns, rowData, defaultColDef: { width: 120 } };
const result = validateConfig(config);
if (result.valid) createGridFromConfig(config);`;

const tabs = {
  Vanilla: 'const api = createGridFromConfig(config);',
  'Custom Element': '<war-grid .config=${config}></war-grid>',
  React: '<WarGrid config={config} />',
  Angular: '<war-grid [config]="config"></war-grid>',
  Blazor: '<WarGrid Config="@config" /> // System.Text.Json, camelCase',
  Vue: '<WarGrid :config="config" />',
} as const;

const sample = () => ({
  schemaVersion: 1,
  columns: [
    { id: 'id', field: 'id', headerName: 'ID' },
    { id: 'name', field: 'name', headerName: 'Name' },
    { id: 'price', field: 'price', headerName: 'Price' },
    { id: 'stock', field: 'stock', headerName: 'Stock' },
    { id: 'category', field: 'category', headerName: 'Category' },
    { id: 'rating', field: 'rating', headerName: 'Rating' },
  ],
  rowData: Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    name: `Product ${i + 1}`,
    price: 5 + (i % 25),
    stock: i % 10,
    category: `Category ${i % 4}`,
    rating: 1 + (i % 5),
  })),
  defaultColDef: { width: 120 },
});

export default {
  featureId: 'GRID-A02-F01',
  title: 'Shared configuration contract',
  description:
    'One serializable grid configuration with validation and per-adapter bindings.',
  expectedBehavior:
    'Editing the JSON re-renders the grid. Switching tabs keeps the same grid. An invalid config shows the same error codes in every adapter.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateConfig',
      description: 'Returns errors, warnings and function-valued key paths.',
    },
    {
      kind: 'Function',
      name: 'createGridFromConfig',
      description: 'Checks the schema version and creates a grid.',
    },
    {
      kind: 'Constant',
      name: 'configSchemaVersion',
      description: 'The supported schema version.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const editor = doc.createElement('textarea');
    editor.rows = 8;
    const editorLabel = doc.createElement('label');
    editorLabel.append('Grid configuration (JSON) ', editor);
    const toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = true;
    const toggleLabel = doc.createElement('label');
    toggleLabel.append(toggle, ' Schema validation');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Validation result');
    status.setAttribute('aria-live', 'polite');
    const count = doc.createElement('p');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Configured grid');
    const tabList = doc.createElement('div');
    tabList.setAttribute('role', 'tablist');
    tabList.setAttribute('aria-label', 'Adapters');
    const panel = doc.createElement('pre');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-label', 'Adapter binding');
    panel.tabIndex = 0;
    const buttons: HTMLButtonElement[] = [];
    const select = (index: number) => {
      buttons.forEach((button, i) => {
        button.setAttribute('aria-selected', String(i === index));
        button.tabIndex = i === index ? 0 : -1;
      });
      const name = buttons[index]?.textContent as keyof typeof tabs;
      panel.textContent = tabs[name];
    };
    Object.keys(tabs).forEach((name, index) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.setAttribute('role', 'tab');
      button.textContent = name;
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', (event) => {
        const step =
          event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        event.preventDefault();
        const next = (index + step + buttons.length) % buttons.length;
        select(next);
        buttons[next]?.focus();
      });
      buttons.push(button);
      tabList.append(button);
    });
    select(0);

    const draw = (config: GridConfig<Row>) => {
      const api = createGridFromConfig(config);
      const head = doc.createElement('tr');
      for (const column of config.columns) {
        const cell = doc.createElement('th');
        cell.textContent = column.headerName ?? column.id;
        head.append(cell);
      }
      const rows = api.getVisibleRows().slice(0, 10);
      table.replaceChildren(
        head,
        ...rows.map((row) => {
          const line = doc.createElement('tr');
          for (const column of config.columns) {
            const cell = doc.createElement('td');
            cell.textContent = String(api.getCellValue(row, column.id) ?? '');
            line.append(cell);
          }
          return line;
        }),
      );
      count.textContent = `Rows: ${api.getRowCount()}`;
      api.dispose();
    };
    const apply = () => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(editor.value);
      } catch {
        status.value = 'config.invalid-json';
        return;
      }
      if (toggle.checked) {
        const result = validateConfig(parsed);
        if (!result.valid) {
          status.value = result.errors
            .map((e) => `${e.code} (${e.path})`)
            .join('; ');
          return;
        }
        const extra = [...result.warnings, ...[]].map((w) => w.code);
        status.value = extra.length
          ? `Valid with warnings: ${extra.join(', ')}`
          : 'Valid';
      } else status.value = 'Validation off';
      try {
        draw(parsed as GridConfig<Row>);
      } catch (error) {
        status.value = error instanceof Error ? error.message : 'Failed';
      }
    };
    const reset = () => {
      editor.value = JSON.stringify(sample(), null, 2);
      apply();
    };
    editor.addEventListener('input', apply);
    toggle.addEventListener('change', apply);
    target.append(
      editorLabel,
      toggleLabel,
      action(doc, 'Reset to sample', reset),
      status,
      tabList,
      panel,
      count,
      table,
    );
    reset();
  },
} satisfies Example;
