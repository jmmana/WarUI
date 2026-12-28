import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F10',
  'Density variants',
  'Compact, comfortable and spacious change the padding and header height of every panel; --war-dash-density-scale sets a scale of your own while the density is comfortable.',
  {
    code: "el.density = 'compact';",
    async setup({ s, log, select }) {
      select(
        'Density',
        ['compact', 'comfortable', 'spacious'],
        'comfortable',
        (v) => {
          s.density = v as 'compact';
          log('density ' + s.density);
        },
      );
      select('Custom scale', ['1', '0.75', '1.25', '1.5'], '1', (v) => {
        s.tokens = { '--war-dash-density-scale': v };
      });
    },
  },
);
