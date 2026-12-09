import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F05',
  'Feature discovery prompts',
  'A gentle prompt appears for a feature not used after a while, with snooze and stop.',
  {
    setup: ({ s, log, button }) => {
      s.discovery = {
        feature: 'export',
        after: 1500,
        title: 'Did you know you can export reports?',
      };
      button('Use the export feature', () => {
        s.markUsed('export');
        log('used: no more prompt');
      });
    },
    code: "s.discovery = { feature: 'export', after: 1500, title: 'Did you know you can export reports?' };\nbutton('Use the export feature', () => { s.markUsed('export'); log('used: no more prompt'); });",
  },
);
