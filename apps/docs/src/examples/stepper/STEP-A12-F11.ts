import manifest from './size-manifest.json';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F11',
  'Measured bundle sizes',
  'Generated measurements distinguish the headless state engine from the complete Lit component. Missing historical releases are not measured.',
  {
    setup: ({ s, el, button, log }) => {
      const table = el('table');
      s.after(table);
      const render = (compression: 'raw' | 'gzip' | 'brotli') => {
        table.replaceChildren(
          el(
            'caption',
            `${compression} bytes, measured ${manifest.measuredAt}`,
          ),
        );
        const head = el('tr');
        head.append(
          el('th', 'Entry', { scope: 'col' }),
          el('th', 'Bytes', { scope: 'col' }),
          el('th', 'Gzip budget status', { scope: 'col' }),
        );
        table.append(head);
        for (const [entry, sizes] of Object.entries(manifest.entries)) {
          const limit = Object.entries(manifest.budgets).find(
            ([key]) => key === entry,
          )?.[1];
          const row = el('tr');
          row.append(
            el('th', entry, { scope: 'row' }),
            el('td', String(sizes[compression])),
            el(
              'td',
              limit === undefined
                ? 'Reported separately; no budget'
                : `${sizes.gzip > limit ? 'OVER' : 'Within'} ${limit} B budget (${sizes.gzip - limit} B delta)`,
            ),
          );
          table.append(row);
        }
        log(
          'Release history: not measured. Themes are outside the base CSS measurement.',
        );
      };
      for (const compression of ['raw', 'gzip', 'brotli'] as const)
        button(compression, () => render(compression));
      render('gzip');
    },
    code: 'node tools/stepper-evidence/measure.mjs // writes size-manifest.json; exits nonzero over budget',
  },
);
