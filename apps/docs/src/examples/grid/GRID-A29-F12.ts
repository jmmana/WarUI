import { createGridPatternFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `createGridPatternFilter({ mode: 'regex', regex: { maxLength: 100, timeBudgetMs: 50 } });`;
const rows = Array.from({ length: 100_000 }, (_, i) => `user${i}@example.org`);

export default {
  featureId: 'GRID-A29-F12',
  title: 'Bounded regex and pattern filtering',
  description:
    'Contains mode escapes input. Regex mode rejects catastrophic constructs and stops at a time budget.',
  expectedBehavior:
    'Unsafe patterns are rejected with an inline message tied to the input. Slow runs stop and explain that results are partial.',
  controls: [
    {
      name: 'mode',
      label: 'Mode',
      type: 'select',
      default: 'contains',
      options: [
        { label: 'Contains', value: 'contains' },
        { label: 'Regex', value: 'regex' },
      ],
    },
    {
      name: 'maxLength',
      label: 'Max pattern length',
      type: 'number',
      default: 60,
      min: 5,
      max: 200,
    },
    {
      name: 'budget',
      label: 'Time budget (ms)',
      type: 'number',
      default: 50,
      min: 1,
      max: 1000,
    },
    {
      name: 'preset',
      label: 'Pattern preset',
      type: 'select',
      default: 'safe',
      options: [
        { label: 'Safe: ^user99\\d@', value: '^user99\\d@' },
        { label: 'Nested quantifier: (a+)+$', value: '(a+)+$' },
        {
          label: 'Huge alternation',
          value: Array.from({ length: 40 }, (_, i) => `u${i}`).join('|'),
        },
        { label: 'Literal text: (a+)', value: '(a+)' },
      ],
    },
  ],
  api: [
    { kind: 'Method', name: 'createGridPatternFilter' },
    { kind: 'Method', name: 'inspectRegexPattern' },
    { kind: 'Property', name: 'filter.regex.maxLength' },
    { kind: 'Property', name: 'filter.regex.timeBudgetMs' },
    { kind: 'Property', name: 'onFilterRejected' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const label = doc.createElement('label');
    label.textContent = 'Filter ';
    const input = doc.createElement('input');
    input.type = 'text';
    input.value = String(values.preset);
    const error = doc.createElement('p');
    error.id = 'war-grid-filter-error';
    error.setAttribute('role', 'alert');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    label.append(input);
    const filter = createGridPatternFilter({
      mode: values.mode as 'contains' | 'regex',
      regex: {
        maxLength: Number(values.maxLength),
        timeBudgetMs: Number(values.budget),
      },
      onFilterRejected(event) {
        error.textContent = event.message;
      },
    });
    const apply = async () => {
      error.textContent = '';
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      const run = await filter.filter(rows, (r) => r, input.value);
      if (run.rejection) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
        status.textContent = 'No filter applied.';
        return;
      }
      status.textContent = `${run.rows.length} of ${rows.length} rows${run.complete ? '' : `. ${run.message}`}`;
    };
    input.addEventListener('input', () => void apply());
    void apply();
    host.append(label, error, status);
  },
} satisfies Example;
