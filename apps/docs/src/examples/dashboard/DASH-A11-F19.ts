import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F19',
  'Minimum target size for handles',
  'The hit area of handles is at least 24 pixels and grows with touch targets set to large.',
  {
    attributes: { editable: '' },
    code: "el.tokens = { '--war-dash-handle-hit-size': '44px' };\nel.touchTargets = 'large';",
    async setup({ s, log, range, select }) {
      range('Hit size (px)', 16, 56, 24, (n) => {
        s.tokens = { '--war-dash-handle-hit-size': `${n}px` };
        void s.updateComplete.then(() =>
          log(JSON.stringify(s.getTokens()['--war-dash-handle-hit-size'])),
        );
      });
      select('Touch targets', ['auto', 'large'], 'auto', (v) => {
        s.touchTargets = v as 'auto';
      });
    },
  },
);
