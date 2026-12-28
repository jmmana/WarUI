import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F01',
  'Default theme and token baseline',
  'getTokens lists the --war-dash tokens with the values in use; an empty value means the default of the stylesheet.',
  {
    code: 'el.getTokens();',
    async setup({ s, log, button, select }) {
      await s.updateComplete;
      let group = 'all';
      const read = () =>
        Object.entries(s.getTokens()).filter(
          ([name]) => group === 'all' || name.includes(group),
        );
      const show = () =>
        log(
          read()
            .map(([name, value]) => `${name}: ${value}`)
            .join('\n'),
        );
      select(
        'Group',
        ['all', 'gap', 'radius', 'header', 'handle', 'placeholder', 'focus'],
        'all',
        (value) => {
          group = value;
          show();
        },
      );
      button('Copy as CSS', () => {
        const body = read()
          .filter(([, value]) => value)
          .map(([name, value]) => `  ${name}: ${value};`)
          .join('\n');
        const css = `war-dashboard-layout {\n${body}\n}`;
        void s.ownerDocument.defaultView?.navigator.clipboard?.writeText(css);
        log(css);
      });
      show();
    },
  },
);
