import {
  createCellEditing,
  createGrid,
  parseNumber,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = parseNumber('1 234,5', 'fr-FR', { type: 'currency', currency: 'EUR', strict: true });
if (result.ok) store(result.value);`;

export default {
  featureId: 'GRID-A24-F07',
  title: 'Locale-aware number parsing',
  description:
    'An editable price cell reads input by the active locale and rejects ambiguous text.',
  expectedBehavior:
    'Valid input is stored as a number and redisplayed formatted. Invalid input keeps the editor open with an error.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'parseNumber',
      description: 'Parses locale input into a number.',
    },
    {
      kind: 'Option',
      name: 'strictParsing',
      description: 'Rejects mixed separators.',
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
    let locale = 'fr-FR';
    let strict = false;
    type Row = { id: number; name: string; price: number };
    const grid = createGrid<Row>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: Array.from({ length: 40 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        price: 1000 + i * 12.5,
      })),
      columns: [
        { id: 'name', field: 'name', header: 'Product', width: 200 },
        {
          id: 'price',
          field: 'price',
          header: 'Price',
          width: 200,
          valueFormatter: (value) =>
            new Intl.NumberFormat(locale, {
              style: 'currency',
              currency: 'EUR',
            }).format(value as number),
        },
      ],
    });
    // Parses the text, logs the outcome and stores it in the given row.
    const commit = (text: string, rowId: string): boolean => {
      const result = parseNumber(text, locale, {
        type: 'currency',
        currency: 'EUR',
        strict,
      });
      error.hidden = result.ok;
      if (!result.ok) {
        log.add(`${text} → error: ${result.code}`);
        error.setAttribute('role', 'alert');
        error.textContent = result.message;
        return false;
      }
      log.add(`${text} → ${result.value}`);
      error.removeAttribute('role');
      error.textContent = '';
      grid.setRows(
        grid
          .getState()
          .rows.map((row) =>
            String(row.id) === rowId ? { ...row, price: result.value } : row,
          ),
      );
      stored.value = `Stored value: ${new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(result.value)}`;
      return true;
    };
    const demo = mountGridDemo<Row>(target, {
      grid,
      label: 'Products',
      height: 300,
      selection: 'single',
      editable: ['price'],
      createEditing(current) {
        const inner = createCellEditing(current, {
          columns: [{ id: 'price', editable: true }],
        });
        return {
          ...inner,
          stopEditing(cancel = false) {
            const cell = inner.getEditingCell();
            if (cancel || !cell) return inner.stopEditing(cancel);
            if (!commit(cell.value, cell.rowId)) return false;
            inner.stopEditing(true);
            return true;
          },
        };
      },
    });
    demo.select(
      'Locale',
      ['fr-FR', 'de-DE', 'en-US', 'ar-EG', 'hi-IN'].map((v) => [v, v] as const),
      (value) => {
        locale = value;
        demo.refresh();
      },
      locale,
    );
    demo.toggle('Strict parsing', strict, (on) => {
      strict = on;
    });
    const selected = () => grid.getState().selection.rowIds[0] ?? '1';
    const input = demo.input(
      'Price',
      { inputmode: 'decimal', placeholder: 'selected row' },
      () => undefined,
    );
    const submit = () => {
      if (commit(input.value, selected())) {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      } else {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
      }
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') submit();
    });
    for (const sample of ['1 234,5', '1.234', '1,234.5'])
      demo.button(`Paste ${sample}`, () => {
        input.value = sample;
        submit();
      });
    const stored = demo.output(
      'Stored value',
      'Stored value: none',
      'Selected row',
    );
    const error = doc.createElement('span');
    error.id = `price-error-${Math.random().toString(36).slice(2)}`;
    error.hidden = true;
    demo.box('Selected row').append(error);
    const log = demo.log('Parsed values', 'Parser log');
  },
} satisfies Example;
