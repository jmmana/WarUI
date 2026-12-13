import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F10',
  'Density variants',
  'Compact, comfortable and spacious change the padding and header height of every panel.',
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
    },
  },
);
