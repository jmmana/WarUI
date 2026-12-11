import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as bundle from '../../../../../packages/components/src/components/button/button-bundle.js';
export default buttonExample(
  {
    featureId: 'BUTT-A11-F04',
    title: 'Strict per-component size budget',
    description:
      'A budget table computed from a manifest and measured sizes; modules over budget fail.',
    expectedBehavior:
      'Each row shows size, budget, headroom and a percentage; rows over budget are flagged and the failure list names them.',
    controls: [
      choice('compression', 'Compression', 'gzip', ['gzip', 'brotli']),
      check('over', 'Make core exceed budget', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, 'Save'));
      const manifest = {
        core: { gzip: 3000, brotli: 2700 },
        ripple: { gzip: 900, brotli: 800 },
        css: { gzip: 1500, brotli: 1300 },
      };
      const measured = [
        {
          module: 'core',
          gzip: values.over ? 3200 : 2480,
          brotli: values.over ? 2900 : 2210,
        },
        { module: 'ripple', gzip: 610, brotli: 540 },
        { module: 'css', gzip: 1210, brotli: 1050 },
      ];
      const rows = bundle.warButtonBudgetReport(
        manifest,
        measured,
        values.compression === 'brotli' ? 'brotli' : 'gzip',
      );
      const table = doc.createElement('table');
      const head = table.createTHead().insertRow();
      for (const name of [
        'Module',
        'Size (B)',
        'Budget (B)',
        'Headroom',
        'Used',
        'Status',
      ])
        head.insertCell().textContent = name;
      for (const row of rows) {
        const tr = table.insertRow();
        for (const cell of [
          row.module,
          row.size,
          row.budget,
          row.headroom,
          `${row.percent}%`,
          row.ok ? 'ok' : 'over budget',
        ])
          tr.insertCell().textContent = String(cell);
      }
      const failures = bundle.warButtonBudgetFailures(rows);
      output.textContent = failures.length
        ? failures.join('; ')
        : 'All modules within budget.';
      target.append(table, output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    '\n// size-budget.json: { "core": { "gzip": 3000, "brotli": 2700 } }',
);
