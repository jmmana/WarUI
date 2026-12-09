import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F01',
  'Default theme and token baseline',
  'Without configuration the dashboard defines a full set of --war-dash tokens that getTokens returns.',
  {
    code: 'el.getTokens();',
    async setup({ s, log, button }) {
      await s.updateComplete;
      button('Read tokens', () =>
        log(JSON.stringify(s.getTokens()).slice(0, 110)),
      );
      log(Object.keys(s.getTokens()).length + ' tokens');
    },
  },
);
