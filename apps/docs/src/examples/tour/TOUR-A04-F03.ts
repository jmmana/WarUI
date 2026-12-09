import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F03',
  'Route and URL triggers',
  'A URL parameter starts a tour; unknown names are ignored.',
  {
    setup: ({ s, log, button }) => {
      s.register('billing', { steps: [{ title: 'Billing tour' }] });
      button('Open ?tour=billing', () =>
        log(`started: ${s.startFromUrl('https://example.test/?tour=billing')}`),
      );
      button('Open ?tour=nope', () =>
        log(`started: ${s.startFromUrl('https://example.test/?tour=nope')}`),
      );
    },
    code: "s.register('billing', { steps: [{ title: 'Billing tour' }] });\nbutton('Open ?tour=billing', () => log(`started: ${s.startFromUrl('https://example.test/?tour=billing')}`));\nbutton('Open ?tour=nope', () => log(`started: ${s.startFromUrl('https://example.test/?tour=nope')}`));",
  },
);
