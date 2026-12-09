import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F04',
  'Visible, themeable focus indicators',
  'The focus ring uses tokens for colour, width, offset and style so it can match any theme.',
  {
    code: "el.tokens = { '--war-dash-focus-width': '4px' };",
    async setup({ s, button, range, select }) {
      range('Ring width', 1, 6, 2, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-focus-width': `${n}px` };
      });
      select('Style', ['solid', 'dashed', 'dotted'], 'solid', (v) => {
        s.tokens = { ...s.tokens, '--war-dash-focus-style': v };
      });
      button('Focus revenue', () => s.focusPanel('revenue'));
    },
  },
);
