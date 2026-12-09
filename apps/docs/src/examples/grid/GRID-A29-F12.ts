import { createGrid, createGridPatternFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Account {
  id: number;
  email: string;
}

const source = `createGridPatternFilter({ mode: 'regex', regex: { maxLength: 100, timeBudgetMs: 50 } });`;
const records: Account[] = Array.from({ length: 100_000 }, (_, id) => ({
  id,
  email: `user${id}@example.org`,
}));

export default {
  featureId: 'GRID-A29-F12',
  title: 'Bounded regex and pattern filtering',
  description:
    'Contains mode escapes input. Regex mode rejects catastrophic constructs and stops at a time budget.',
  expectedBehavior:
    'Unsafe patterns are rejected with an inline message tied to the input. Slow runs stop and explain that results are partial.',
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    const presets = [
      { label: 'Safe: ^user99\\d@', value: '^user99\\d@' },
      { label: 'Nested quantifier: (a+)+$', value: '(a+)+$' },
      {
        label: 'Huge alternation',
        value: Array.from({ length: 40 }, (_, i) => `u${i}`).join('|'),
      },
      { label: 'Literal text: (a+)', value: '(a+)' },
    ];
    let mode: 'contains' | 'regex' = 'contains';
    let maxLength = 60;
    let budget = 50;
    const grid = createGrid<Account>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      rows: records,
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 100 },
        { id: 'email', field: 'email', header: 'Email', width: 300 },
      ],
    });
    const demo = mountGridDemo<Account>(target, {
      grid,
      label: 'Accounts',
      height: 360,
      selection: 'single',
      editable: [],
      hideStatus: true,
    });
    const status = demo.output('Match count', '', 'Match result');
    const error = doc.createElement('p');
    error.id = 'war-grid-filter-error';
    error.setAttribute('role', 'alert');
    demo.box('Match result').append(error);

    let input: HTMLInputElement;
    const apply = async () => {
      const filter = createGridPatternFilter({
        mode,
        regex: { maxLength, timeBudgetMs: budget },
        onFilterRejected(event) {
          error.textContent = event.message;
        },
      });
      error.textContent = '';
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      const run = await filter.filter(records, (r) => r.email, input.value);
      if (run.rejection) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
        status.value = 'No filter applied.';
        return;
      }
      grid.setRows(run.rows);
      demo.refresh();
      status.value = `${run.rows.length} of ${records.length} rows${run.complete ? '' : `. ${run.message}`}`;
    };
    demo.select(
      'Mode',
      [
        ['contains', 'Contains'],
        ['regex', 'Regex'],
      ],
      (value) => {
        mode = value as typeof mode;
        void apply();
      },
      mode,
    );
    const lengthInput = demo.input(
      'Max pattern length',
      { type: 'number', min: '5', max: '200' },
      (value) => {
        maxLength = Number(value) || 5;
        void apply();
      },
    );
    lengthInput.value = String(maxLength);
    const budgetInput = demo.input(
      'Time budget (ms)',
      { type: 'number', min: '1', max: '1000' },
      (value) => {
        budget = Number(value) || 1;
        void apply();
      },
    );
    budgetInput.value = String(budget);
    demo.select(
      'Pattern preset',
      presets.map((p) => [p.value, p.label] as const),
      (value) => {
        input.value = value;
        void apply();
      },
      presets[0]?.value,
    );
    input = demo.input('Filter', {}, () => void apply());
    input.value = presets[0]?.value ?? '';
    void apply();
  },
} satisfies Example;
