import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F25',
  'Screen reader testing matrix and expected-output reference',
  'Expected announcements per screen reader and browser pair.',
  {
    attributes: [
      ['label', 'Screen reader testing matrix and expected-output reference'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'NVDA + Firefox: "Fruit, combo box, collapsed"; VoiceOver + Safari: "Fruit, pop-up button"; TalkBack + Chrome: "Fruit, drop-down list"'`,
  },
);
