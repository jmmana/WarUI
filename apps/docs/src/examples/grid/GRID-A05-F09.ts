import {
  coerceValue,
  datetimeTz,
  decimal,
  type CoerceResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'zone',
      label: 'User timezone',
      type: 'select',
      default: 'UTC',
      options: [
        { label: 'UTC', value: 'UTC' },
        { label: 'New York', value: 'America/New_York' },
        { label: 'Madrid', value: 'Europe/Madrid' },
      ],
    },
    {
      name: 'value',
      label: 'Value input',
      type: 'text',
      default: '1,000.50',
    },
    { name: 'strict', label: 'Strict mode', type: 'checkbox', default: false },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const strict = values.strict === true;
    const zone = String(values.zone);
    const options = { locale: 'en-US', strict, zone };
    const hint = doc.createElement('p');
    hint.id = 'coercion-hint';
    hint.textContent = 'US format: thousands with commas, decimal point.';
    const amount = doc.createElement('p');
    amount.setAttribute('role', 'status');
    amount.setAttribute('aria-label', 'Amount preview');
    amount.setAttribute('aria-describedby', 'coercion-hint');
    amount.textContent = text(
      coerceValue(decimal, String(values.value), options),
    );
    const when = doc.createElement('p');
    when.setAttribute('role', 'status');
    when.setAttribute('aria-label', 'Datetime preview');
    when.textContent = text(
      coerceValue(datetimeTz, '2024-03-10T02:30', options),
    );
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Status preview');
    status.textContent = text(
      coerceValue(
        { fieldType: 'enum', enumValues: ['pending', 'settled'] },
        'pending',
        options,
      ),
    );
    target.append(hint, amount, when, status);
  },
} satisfies Example;
