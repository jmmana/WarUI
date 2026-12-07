import {
  createGrid,
  createMarkdownExportAdapter,
  getExportAdapters,
  registerExportAdapter,
  unregisterExportAdapter,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, logPanel, sales, type Sale } from '../../lib/export-demo.js';

const source = `registerExportAdapter(createMarkdownExportAdapter());
const result = await grid.runExport({ format: 'markdown', output: 'string' });`;

export default {
  featureId: 'GRID-A20-F23',
  title: 'Register an export adapter',
  description:
    'Add custom export formats to the registry and export through the menu.',
  expectedBehavior:
    'After registering, Markdown appears in the menu and the Format select and exports a Markdown table. Unregistering removes it.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'registerExportAdapter',
      type: '(adapter, { replace? }) => void',
    },
    {
      kind: 'Function',
      name: 'unregisterExportAdapter',
      type: '(id) => boolean',
    },
    {
      kind: 'Function',
      name: 'getExportAdapters',
      type: '() => readonly ExportAdapter[]',
    },
    {
      kind: 'Property',
      name: 'adapter.capabilities',
      type: '{ groupedHeaders, totals, formulas, streaming, sanitizeFormulas }',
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
    const doc = target.ownerDocument;
    const log = logPanel(doc, 'Export log');
    const grid = createGrid({
      rows: sales,
      getRowId: ({ id }) => id,
      defaultColDef: { sortable: true },
      batching: 'sync',
      columns: [
        { id: 'region', field: 'region', header: 'Region' },
        { id: 'product', field: 'product', header: 'Product' },
        {
          id: 'amount',
          field: 'amount',
          header: 'Amount',
          exportType: 'number',
        },
        {
          id: 'margin',
          field: 'margin',
          header: 'Margin',
          exportType: 'number',
        },
      ],
    });
    const demo = mountGridDemo<Sale>(target, {
      grid,
      label: 'Sales',
      height: 220,
    });
    demo.toggle('Register Markdown adapter', false, (on) => {
      if (on)
        registerExportAdapter(createMarkdownExportAdapter(), { replace: true });
      else unregisterExportAdapter('markdown');
      refresh();
      log.textContent = `Registered formats: ${getExportAdapters()
        .map(({ id }) => id)
        .join(', ')}`;
    });
    const select = demo.select('Format', [], () => undefined);
    select.setAttribute('aria-label', 'Format');

    const run = (format: string) => {
      grid
        .runExport({ format, output: 'string', fileName: 'grid' })
        .then((result) => {
          log.textContent = `${describe(result)}\n${result.text ?? '(binary file, not shown)'}`;
        })
        .catch((error: unknown) => {
          log.textContent = `Error: ${error instanceof Error ? error.message : String(error)}`;
        });
    };
    const runDownload = (format: string) =>
      grid
        .runExport({ format, output: 'download', fileName: 'grid' })
        .then((result) => {
          log.textContent = describe(result);
        })
        .catch((error: unknown) => {
          log.textContent = `Error: ${error instanceof Error ? error.message : String(error)}`;
        });
    demo.button('Export selected format', () => run(select.value));

    const wrap = doc.createElement('span');
    wrap.style.cssText = 'position:relative;display:inline-block';
    const button = demo.button('Export', () => {
      if (!menu.hidden) return closeMenu(true);
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      focusItem(0);
    });
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    const menu = doc.createElement('ul');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Export menu');
    menu.hidden = true;
    menu.className = 'wgd-box';
    menu.style.cssText =
      'position:absolute;z-index:5;margin:0;list-style:none;min-inline-size:10rem';
    demo.toolbar.append(wrap);
    wrap.append(button, menu);

    let items: HTMLElement[] = [];
    const closeMenu = (focus: boolean) => {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (focus) button.focus();
    };
    const focusItem = (index: number) => {
      const count = items.length;
      items[(index + count) % count]?.focus();
    };
    const refresh = () => {
      const adapters = getExportAdapters();
      select.replaceChildren(
        ...adapters.map((adapter) => {
          const option = doc.createElement('option');
          option.value = adapter.id;
          option.textContent = adapter.label;
          return option;
        }),
      );
      items = adapters.map((adapter) => {
        const item = doc.createElement('li');
        item.setAttribute('role', 'menuitem');
        item.tabIndex = -1;
        item.textContent = adapter.label;
        item.dataset['format'] = adapter.id;
        item.style.cursor = 'pointer';
        const choose = () => {
          closeMenu(true);
          select.value = adapter.id;
          if (adapter.binary) void runDownload(adapter.id);
          else run(adapter.id);
        };
        item.addEventListener('click', choose);
        item.addEventListener('keydown', (event) => {
          const index = items.indexOf(item);
          if (event.key === 'ArrowDown') focusItem(index + 1);
          else if (event.key === 'ArrowUp') focusItem(index - 1);
          else if (event.key === 'Home') focusItem(0);
          else if (event.key === 'End') focusItem(items.length - 1);
          else if (event.key === 'Enter' || event.key === ' ') choose();
          else if (event.key === 'Escape') closeMenu(true);
          else if (event.key === 'Tab') closeMenu(false);
          else return;
          event.preventDefault();
        });
        return item;
      });
      menu.replaceChildren(...items);
    };
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      focusItem(event.key === 'ArrowDown' ? 0 : -1);
    });

    unregisterExportAdapter('markdown');
    refresh();
    demo.box('Export output').append(log);
  },
} satisfies Example;
