import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F19',
  'Status Change Events and Live Announcements',
  'war-status-change reports the statuses and changes are announced.',
  {
    setup: ({ s, log, button }) => {
      s.on('status-change', (event) =>
        log((event.detail.statuses as string[]).join(', ')),
      );
      s.on('announce', (event) => log(`announced: ${event.detail.message}`));
      button('Next', () => s.next());
    },
    code: "s.on('status-change', (event) => log((event.detail.statuses as string[]).join(', ')));\ns.on('announce', (event) => log(`announced: ${event.detail.message}`));\nbutton('Next', () => s.next());",
  },
);
