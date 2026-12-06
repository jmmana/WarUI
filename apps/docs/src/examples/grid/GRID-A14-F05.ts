import { createNumberEditor, type NumberEditor } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const editor = createNumberEditor({
  min: 0, max: 100, step: 1, precision: 2,
  locale: 'de-DE', allowNull: false,
});
editor.parse('1.234,5'); // { ok: true, value: 1234.5 }
editor.step('10', 1, true); // Shift: +10`;

interface Line {
  id: number;
  product: string;
  quantity: number;
  discount: number;
}

export default {
  featureId: 'GRID-A14-F05',
  title: 'Number editor',
  description:
    'A numeric editor with min, max, step, precision and locale-aware parsing.',
  expectedBehavior:
    'The editor parses input using the selected locale. ArrowUp and ArrowDown change the value by step, Shift by 10 steps. Out-of-range values are rejected or clamped. The committed value is a number or null.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en-US',
      options: [
        { value: 'en-US', label: 'en-US' },
        { value: 'de-DE', label: 'de-DE' },
        { value: 'fr-FR', label: 'fr-FR' },
      ],
    },
    { name: 'min', label: 'Quantity min', type: 'number', default: 0 },
    { name: 'max', label: 'Quantity max', type: 'number', default: 1000 },
    { name: 'step', label: 'Quantity step', type: 'number', default: 1 },
    {
      name: 'precision',
      label: 'Discount precision',
      type: 'number',
      default: 2,
      min: 0,
      max: 6,
    },
    {
      name: 'allowNull',
      label: 'Allow empty (null)',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'clamp',
      label: 'Clamp to range',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createNumberEditor',
      description: 'Creates the numeric editor model.',
    },
    {
      kind: 'Option',
      name: 'editorParams',
      description: 'min, max, step, precision, locale, allowNull.',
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
    const num = (name: string, fallback: number) => {
      const v = Number(values[name]);
      return Number.isFinite(v) ? v : fallback;
    };
    const locale = String(values.locale);
    const common = {
      locale,
      allowNull: values.allowNull === true,
      clamp: values.clamp === true,
    };
    let quantity: NumberEditor;
    let discount: NumberEditor;
    try {
      quantity = createNumberEditor({
        ...common,
        min: num('min', 0),
        max: num('max', 1000),
        step: num('step', 1),
        precision: 0,
      });
      discount = createNumberEditor({
        ...common,
        min: 0,
        max: 100,
        step: 1,
        precision: num('precision', 2),
      });
    } catch (error) {
      const p = target.ownerDocument.createElement('p');
      p.setAttribute('role', 'alert');
      p.textContent = error instanceof Error ? error.message : String(error);
      target.append(p);
      return;
    }
    const doc = target.ownerDocument;
    const rows: Line[] = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      product: `Item ${i + 1}`,
      quantity: 10 + i,
      discount: (i % 5) * 2.5,
    }));
    const demo = mountGridDemo<Line>(target, {
      label: 'Order lines',
      data: rows,
      columns: [
        { id: 'id', field: 'id', header: 'Line', width: 80 },
        { id: 'product', field: 'product', header: 'Product', width: 180 },
        { id: 'quantity', field: 'quantity', header: 'Quantity', width: 120 },
        { id: 'discount', field: 'discount', header: 'Discount', width: 120 },
      ],
      gridOptions: {
        getRowId: (r: Line) => String(r.id),
        defaultColDef: { sortable: true },
      },
      height: 280,
    });
    const grid = demo.grid;
    const result = demo.output('Commit result', 'Nothing committed', 'Editors');
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    error.setAttribute('aria-label', 'Editor error');
    const box = demo.box('Editors');
    box.append(error);
    let rowId = '1';
    const current = () => grid.getRowNode(rowId)?.data as Line | undefined;

    demo.select(
      'Order line',
      rows.map((r) => [String(r.id), `Line ${r.id}`] as const),
      (v) => {
        rowId = v;
        load();
      },
      '1',
    );

    const editors: {
      input: HTMLInputElement;
      field: 'quantity' | 'discount';
      editor: NumberEditor;
      name: string;
    }[] = [];
    const bind = (
      name: string,
      field: 'quantity' | 'discount',
      editor: NumberEditor,
    ) => {
      const label = doc.createElement('label');
      label.className = 'wgd-field';
      const input = doc.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.setAttribute('role', 'spinbutton');
      input.setAttribute('aria-label', name);
      label.append(name, input);
      box.append(label);
      const aria = () => {
        const r = editor.parse(input.value);
        const attrs = editor.getAria(r.ok ? r.value : undefined);
        for (const [k, v] of Object.entries(attrs)) {
          if (k !== 'role') input.setAttribute(k, String(v));
        }
        if (!(r.ok && typeof r.value === 'number'))
          input.removeAttribute('aria-valuenow');
      };
      input.addEventListener('input', () => {
        error.textContent = '';
        aria();
      });
      input.addEventListener('wheel', (e) => editor.handleWheel(e), {
        passive: false,
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const r = editor.step(
            input.value,
            e.key === 'ArrowUp' ? 1 : -1,
            e.shiftKey,
          );
          if (r.ok) {
            input.value = editor.format(r.value);
            error.textContent = '';
            aria();
          } else error.textContent = r.message;
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const r = editor.parse(input.value);
          if (!r.ok) {
            error.textContent = `${name}: ${r.message}`;
            input.setAttribute('aria-invalid', 'true');
            return;
          }
          input.removeAttribute('aria-invalid');
          error.textContent = '';
          const next = grid.getState().rows.slice();
          const node = grid.getRowNode(rowId);
          if (!node) return;
          next[node.index] = {
            ...node.data,
            [field]: r.value ?? 0,
          } as Line;
          grid.setRows(next);
          input.value = editor.format(r.value);
          aria();
          result.value = `Line ${rowId} ${name} set to ${String(r.value)}`;
          demo.refresh();
        }
      });
      editors.push({ input, field, editor, name });
      aria();
    };
    bind('Quantity', 'quantity', quantity);
    bind('Discount', 'discount', discount);
    function load() {
      const row = current();
      for (const e of editors) {
        e.input.value = row ? e.editor.format(row[e.field]) : '';
        e.input.removeAttribute('aria-invalid');
        e.input.dispatchEvent(new Event('input'));
      }
      error.textContent = '';
    }
    load();
  },
} satisfies Example;
