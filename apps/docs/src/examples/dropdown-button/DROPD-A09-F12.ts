import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F12',
  'Visual regression and diagnostics',
  'Reference states side by side for screenshot comparison, with diagnostics.',
  {
    setup: ({ d, log, button, make }) => {
      d.label = 'default';
      make({ label: 'disabled' }).disabled = true;
      make({ label: 'busy' }).busy = true;
      const split = make({ label: 'split' });
      split.split = true;
      button('diagnostics()', () => log(d.diagnostics()));
    },
    code: "d.label = 'default';\nmake({ label: 'disabled' }).disabled = true;\nmake({ label: 'busy' }).busy = true;\nconst split = make({ label: 'split' });\nsplit.split = true;\nbutton('diagnostics()', () => log(d.diagnostics()));",
  },
);
