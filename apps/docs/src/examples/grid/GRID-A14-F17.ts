import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let block = true;\nconst invalid = new Set<string>();\nconst rule = (v: unknown) => (/^[^@\\s]+@[^@\\s]+$/.test(String(v)) ? undefined : 'Enter an email address');\nconst e = mountEditDemo(target, {\n  cellClass: (row, field) => (invalid.has(`${row.id}:${field}`) ? 'is-negative' : ''),\n  commit: (id, field, value) => {\n    const error = field === 'email' ? rule(value) : undefined;\n    if (error && block) return error;\n    if (error) invalid.add(`${id}:${field}`);\n    else invalid.delete(`${id}:${field}`);\n    e.store.update(id, { [field]: value });\n    e.redraw();\n    return undefined;\n  },\n});\ne.demo.select('Validation mode', [['block', 'Block'], ['mark', 'Mark']], (v) => (block = v === 'block'));\ne.demo.button('Edit first email', () => e.start('1', 'email'));";

export default {
  featureId: 'GRID-A14-F17',
  title: 'Edit Validation and Error Display',
  description:
    'Checks values with synchronous and asynchronous validators, both per cell and per row. An invalid value can either block the commit or be stored with an error marker. Errors appear as inline messages, cell styling and a tooltip.',
  expectedBehavior:
    'In block mode, an invalid commit keeps the editor open and shows the message. In mark mode, the value is stored with a red border and an error icon. While async validation runs, the cell shows a pending state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].validators',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].asyncValidator(value, row, signal)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'rowValidator',
      description: 'Specified surface; shown here with the headless kit.',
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
    let block = true;
    const invalid = new Set<string>();
    const rule = (v: unknown) =>
      /^[^@\s]+@[^@\s]+$/.test(String(v))
        ? undefined
        : 'Enter an email address';
    const e = mountEditDemo(target, {
      cellClass: (row, field) =>
        invalid.has(`${row.id}:${field}`) ? 'is-negative' : '',
      commit: (id, field, value) => {
        const error = field === 'email' ? rule(value) : undefined;
        if (error && block) return error;
        if (error) invalid.add(`${id}:${field}`);
        else invalid.delete(`${id}:${field}`);
        e.store.update(id, { [field]: value });
        e.redraw();
        return undefined;
      },
    });
    e.demo.select(
      'Validation mode',
      [
        ['block', 'Block'],
        ['mark', 'Mark'],
      ],
      (v) => (block = v === 'block'),
    );
    e.demo.button('Edit first email', () => e.start('1', 'email'));
  },
} satisfies Example;
