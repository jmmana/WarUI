import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F24',
  'Reading order synchronized with visual order',
  'The DOM order always follows the visual order, so a screen reader reads panels the way they appear.',
  {
    attributes: { editable: '' },
    code: "el.moveItem('users', 0, 0); // DOM order follows",
    async setup({ s, log, button }) {
      const report = async () => {
        await s.updateComplete;
        log(
          'DOM: ' +
            [...s.shadowRoot!.querySelectorAll('.tile')]
              .map((t) => t.getAttribute('data-id'))
              .join(', '),
        );
      };
      button('Move users to the top', () => {
        s.moveItem('users', 0, 0);
        void report();
      });
      await report();
    },
  },
);
