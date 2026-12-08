import { parseQuickSyntax } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const types: Record<string, string> = { product: 'text', category: 'text', price: 'number' };\nlet apply = (_field: string, _text: string) => {};\nconst values: Record<string, string> = {};\nconst { filters, demo } = mountFilterDemo(target, {}, {\n  headerExtras: (columnId) => {\n    const type = types[columnId];\n    if (!type) return undefined;\n    const input = document.createElement('input');\n    input.setAttribute('aria-label', `Filter ${columnId}`);\n    input.value = values[columnId] ?? '';\n    input.addEventListener('change', () => apply(columnId, input.value));\n    return input;\n  },\n});\nconst summary = demo.output('Active filters', 'none');\napply = (field, text) => {\n  values[field] = text;\n  filters.setColumn(field, parseQuickSyntax(field, types[field]!, text));\n  summary.textContent = filters.getChips().map((chip) => chip.label).join('; ') || 'none';\n};\ndemo.refresh();";

export default {
  featureId: 'GRID-A10-F06',
  title: 'Floating filters',
  description:
    "Floating filters are compact, read-and-edit summaries of each column's filter, shown directly under the header. A button next to each one opens the full filter popup. They keep the most common edits inline while advanced conditions stay accessible.",
  expectedBehavior:
    'Typing under a header filters that column; the summary shows what is active.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'headerExtras',
      description: 'Places an input under each header.',
    },
    {
      kind: 'Method',
      name: 'getChips',
      description: 'Summaries of active filters.',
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
    const types: Record<string, string> = {
      product: 'text',
      category: 'text',
      price: 'number',
    };
    let apply = (_field: string, _text: string) => {};
    const values: Record<string, string> = {};
    const { filters, demo } = mountFilterDemo(
      target,
      {},
      {
        headerExtras: (columnId) => {
          const type = types[columnId];
          if (!type) return undefined;
          const input = document.createElement('input');
          input.setAttribute('aria-label', `Filter ${columnId}`);
          input.value = values[columnId] ?? '';
          input.addEventListener('change', () => apply(columnId, input.value));
          return input;
        },
      },
    );
    const summary = demo.output('Active filters', 'none');
    apply = (field, text) => {
      values[field] = text;
      filters.setColumn(field, parseQuickSyntax(field, types[field]!, text));
      summary.textContent =
        filters
          .getChips()
          .map((chip) => chip.label)
          .join('; ') || 'none';
    };
    demo.refresh();
  },
} satisfies Example;
