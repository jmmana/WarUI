import {
  createFormulaErrors,
  formulaErrorTypes,
  type FormulaErrorType,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const errors = createFormulaErrors({ locale: 'en' });
errors.setCell('A1', '=1/0');
const value = errors.getCellValue('A1'); // { type: '#DIV/0!', message, address }`;

const formulas: Record<FormulaErrorType, string> = {
  '#DIV/0!': '=1/0',
  '#VALUE!': '="abc"+1',
  '#REF!': '=SUM(A1:ZZ9999)',
  '#NAME?': '=FOO(1)',
  '#N/A': '=NA()',
  '#NUM!': '=10^400',
  '#NULL!': '=INTERSECT(B1:B2,C1:C2)',
  '#CYCLE!': '=B8',
  '#ERROR!': '=1+*2',
};

export default {
  featureId: 'GRID-A13-F07',
  title: 'Documented error values',
  description: 'A gallery with one formula for each formula error value.',
  expectedBehavior:
    'Each row shows its error code. The message appears as a tooltip and in the details region. Locale changes translate messages, not codes.',
  controls: [
    {
      name: 'type',
      label: 'Error type',
      type: 'select',
      default: '#DIV/0!',
      options: formulaErrorTypes.map((t) => ({ value: t, label: t })),
    },
    {
      name: 'custom',
      label: 'Custom error renderer',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'English' },
        { value: 'es', label: 'Español' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createFormulaErrors',
      description: 'Creates a formula engine with typed error values.',
    },
    {
      kind: 'Function',
      name: 'isFormulaError',
      description: 'Tests whether a value is a FormulaError.',
    },
    {
      kind: 'Event',
      name: 'formulaError',
      description: 'Fires for each cell that recalculates to an error.',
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
    const errors = createFormulaErrors({
      locale: String(values.locale),
      formulas: values.custom
        ? { errorRenderer: (e) => `\u26a0 ${e.type}` }
        : {},
    });
    let count = 0;
    errors.on('formulaError', (e) => {
      if (e.address.startsWith('A')) count++;
    });
    const entries: Record<string, string> = { B8: '=A8' };
    formulaErrorTypes.forEach((t, i) => {
      entries[`A${i + 1}`] = formulas[t];
    });
    errors.setCells(entries);
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Error values';
    const head = table.createTHead().insertRow();
    for (const label of ['Formula', 'Result', 'Message']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    formulaErrorTypes.forEach((type, i) => {
      const row = body.insertRow();
      if (type === values.type) row.setAttribute('aria-current', 'true');
      row.insertCell().textContent = formulas[type];
      errors.renderCell(row.insertCell(), `A${i + 1}`);
      row.insertCell().textContent = errors.getErrorInfo(type).message;
    });
    const selected = errors.getErrorInfo(
      String(values.type) as FormulaErrorType,
    );
    const region = doc.createElement('div');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Error details');
    for (const line of [
      `${selected.type}`,
      `Message: ${selected.message}`,
      `Cause: ${selected.cause}`,
      `Fix: ${selected.fix}`,
    ]) {
      const p = doc.createElement('p');
      p.textContent = line;
      region.append(p);
    }
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Error count');
    status.textContent = `${count} error values`;
    target.append(table, region, status);
  },
} satisfies Example;
