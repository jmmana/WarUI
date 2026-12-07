import {
  createGrid,
  coerceValue,
  datetimeTz,
  decimal,
  type CoerceResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = coerceValue(decimal, '1,000.50', { locale: 'en-US' });
// { ok: true, value: '1000.50' }
coerceValue(datetimeTz, '2024-03-10T02:30', { zone: 'America/New_York' });`;

const text = (result: CoerceResult) =>
  result.ok ? String(result.value) : result.code;

export default {
  featureId: 'GRID-A05-F09',
  title: 'Type system and value coercion',
  description:
    'Coerce typed input to canonical decimal, datetime and enum values.',
  expectedBehavior:
    "Typing '1,000.50' with a US locale coerces to decimal '1000.50'. A local datetime is stored with an explicit offset. Strict mode rejects implicit conversions with TYPE_MISMATCH.",
  controls: [],
  api: [
    { kind: 'Function', name: 'coerceValue', description: 'Coerces input.' },
    { kind: 'Constant', name: 'decimal', description: 'Decimal field spec.' },
    {
      kind: 'Constant',
      name: 'datetimeTz',
      description: 'Datetime with offset spec.',
    },
    {
      kind: 'Constant',
      name: 'TYPE_MISMATCH',
      description: 'Code of a failed coercion.',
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
    interface Line {
      field: string;
      input: string;
      result: string;
    }
    const grid = createGrid<Line>({
      batching: 'sync',
      rows: [],
      columns: [
        { id: 'field', field: 'field', header: 'Field' },
        { id: 'input', field: 'input', header: 'Input' },
        {
          id: 'result',
          field: 'result',
          header: 'Canonical value',
          width: 260,
        },
      ],
      defaultColDef: { sortable: true },
      getRowId: (row) => row.field,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Coerced values',
      height: 200,
      selection: 'none',
      editable: [],
      hideStatus: true,
    });
    let zone = 'UTC';
    let strict = false;
    let raw = '1,000.50';
    const zoneSelect = demo.select(
      'User timezone',
      [
        ['UTC', 'UTC'],
        ['America/New_York', 'New York'],
        ['Europe/Madrid', 'Madrid'],
      ],
      (value) => {
        zone = value;
        update();
      },
      'UTC',
    );
    void zoneSelect;
    demo.input('Value input', { type: 'text' }, (value) => {
      raw = value;
      update();
    }).value = raw;
    demo.toggle('Strict mode', false, (on) => {
      strict = on;
      update();
    });
    const hint = doc.createElement('p');
    hint.id = 'coercion-hint';
    hint.textContent = 'US format: thousands with commas, decimal point.';
    demo.box('Hint').append(hint);
    const amount = demo.output('Amount preview', '', 'Previews');
    amount.setAttribute('aria-describedby', 'coercion-hint');
    const when = demo.output('Datetime preview', '', 'Previews');
    const status = demo.output('Status preview', '', 'Previews');
    function update() {
      const options = { locale: 'en-US', strict, zone };
      amount.value = text(coerceValue(decimal, raw, options));
      when.value = text(coerceValue(datetimeTz, '2024-03-10T02:30', options));
      status.value = text(
        coerceValue(
          { fieldType: 'enum', enumValues: ['pending', 'settled'] },
          'pending',
          options,
        ),
      );
      grid.setRows([
        { field: 'amount (decimal)', input: raw, result: amount.value },
        {
          field: 'when (datetimeTz)',
          input: '2024-03-10T02:30',
          result: when.value,
        },
        { field: 'status (enum)', input: 'pending', result: status.value },
      ]);
      demo.refresh();
    }
    update();
  },
} satisfies Example;
