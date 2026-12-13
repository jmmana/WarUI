import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F17',
  'Motion tokens and reduced motion',
  'The duration and easing of moves are tokens. Reduced motion sets the duration to zero.',
  {
    attributes: { editable: '' },
    code: "el.transitionDuration = 300;\nel.tokens = { '--war-dash-easing': 'linear' };",
    async setup({ s, button, range, select }) {
      select(
        'Easing',
        ['cubic-bezier(0.2, 0, 0, 1)', 'linear', 'ease-in-out'],
        'linear',
        (v) => {
          s.tokens = { ...s.tokens, '--war-dash-easing': v };
        },
      );
      range('Duration (ms)', 0, 1000, 300, (n) => {
        s.transitionDuration = n;
      });
      button('Move orders down', () => {
        s.moveItem('orders', 4, 4);
      });
      button('Move orders up', () => {
        s.moveItem('orders', 4, 0);
      });
    },
  },
);
