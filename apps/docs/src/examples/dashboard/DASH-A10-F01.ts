import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F01',
  'Single tab stop with roving focus across panels',
  'Only one panel is in the tab order at a time. Arrow keys move the focus between panels.',
  {
    code: '// tabindex 0 on the active panel, -1 on the others',
    async setup({ s, log, button, press }) {
      button('Count tab stops', () =>
        log(
          'tab stops: ' +
            s.shadowRoot!.querySelectorAll('.tile[tabindex="0"]').length,
        ),
      );
      button('Arrow right from revenue', () => {
        press('revenue', 'ArrowRight');
        log('focus ' + s.getFocusedPanelId());
      });
    },
  },
);
