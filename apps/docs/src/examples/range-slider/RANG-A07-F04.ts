import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F04',
  'Screen-reader announcements',
  'Changes are announced; bursts are grouped and the level is configurable.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-announce', (event) =>
        log(
          `announce: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Change', () => s.setRange(30, 70));
      for (const level of ['off', 'minimal', 'normal', 'verbose'] as const)
        button(level, () => {
          s.announceLevel = level;
        });
    },
    code: "s.addEventListener('war-announce', (event) => log(`announce: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Change', () => s.setRange(30, 70));\nfor (const level of ['off', 'minimal', 'normal', 'verbose'] as const) button(level, () => { s.announceLevel = level; });",
  },
);
