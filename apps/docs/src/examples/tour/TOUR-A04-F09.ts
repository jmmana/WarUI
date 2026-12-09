import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F09',
  'Respecting user context',
  'A tour does not start while a dialog is open, the user is typing or a form is dirty.',
  {
    setup: ({ s, stage, log, button }) => {
      s.startGuards = ['typing', 'modal', 'dirty'];
      const field = stage.querySelector<HTMLInputElement>(
        '[data-part="search"]',
      )!;
      button('Start while typing', () => {
        field.focus();
        log(s.start('', 'auto') ? 'started' : s.blockedReason());
      });
      button('Start when calm', () => {
        field.blur();
        log(s.start('', 'auto') ? 'started' : s.blockedReason());
      });
    },
    code: "s.startGuards = ['typing', 'modal', 'dirty'];\nconst field = stage.querySelector<HTMLInputElement>('[data-part=\"search\"]')!;\nbutton('Start while typing', () => { field.focus(); log(s.start('', 'auto') ? 'started' : s.blockedReason()); });\nbutton('Start when calm', () => { field.blur(); log(s.start('', 'auto') ? 'started' : s.blockedReason()); });",
  },
);
