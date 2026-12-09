import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F04',
  'Tile chrome tokens',
  'Background, border, shadow, header height and title colour are tokens, so a panel can look like any card system.',
  {
    code: "el.tokens = { '--war-dash-header-height': '40px' };",
    async setup({ s, range, select }) {
      select(
        'Background',
        ['var(--war-color-surface)', 'var(--war-color-surface-variant)'],
        'var(--war-color-surface)',
        (v) => {
          s.tokens = { ...s.tokens, '--war-dash-tile-bg': v };
        },
      );
      range('Header height (px)', 24, 56, 32, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-header-height': `${n}px` };
      });
      select(
        'Shadow',
        ['none', '0 1px 4px var(--war-color-border)'],
        'none',
        (v) => {
          s.tokens = { ...s.tokens, '--war-dash-tile-shadow': v };
        },
      );
    },
  },
);
