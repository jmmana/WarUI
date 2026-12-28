import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F16',
  'Focus indicator tokens',
  'Colour, width, offset and style of the focus ring are tokens.',
  {
    code: "el.tokens = { '--war-dash-focus-width': '3px' };",
    async setup({ s, button, range, select }) {
      range('Width (px)', 1, 6, 2, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-focus-width': `${n}px` };
      });
      range('Offset (px)', 0, 8, 2, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-focus-offset': `${n}px` };
      });
      select(
        'Colour',
        ['var(--war-color-primary)', 'var(--war-color-danger)'],
        'var(--war-color-primary)',
        (v) => {
          s.tokens = { ...s.tokens, '--war-dash-focus-color': v };
        },
      );
      button('Focus orders', () => s.focusPanel('orders'));
    },
  },
);
