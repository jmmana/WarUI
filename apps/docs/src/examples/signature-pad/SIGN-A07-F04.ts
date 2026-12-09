import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F04',
  'Screen-reader announcements',
  'Changes to the signature pad are announced to screen readers.',
  {
    setup: ({ s, log, button }) => {
      s.announceLevel = 'verbose';
      s.addEventListener('war-announce', (event) =>
        log(
          `announced: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
    },
    code: "s.announceLevel = 'verbose';\ns.addEventListener('war-announce', (event) => log(`announced: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });",
  },
);
