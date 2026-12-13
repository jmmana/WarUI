import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const matrix = [
  [
    'NVDA + Firefox',
    'Combobox name, expanded state and option position are announced',
  ],
  [
    'JAWS + Chrome',
    'aria-activedescendant changes are read without moving focus',
  ],
  [
    'VoiceOver + Safari macOS',
    'Options are reachable with the arrow keys; the live status reads the result count',
  ],
  [
    'VoiceOver + Safari iOS',
    'Double tap opens the list; options read as "n of m"',
  ],
  [
    'TalkBack + Chrome Android',
    'Swipe moves through options; the status message announces results',
  ],
];

export default warAutocompleteExample(
  'AUTO-A11-F26',
  'Screen reader and assistive technology testing matrix',
  'A checklist per screen reader; getA11yState gives the state each step should confirm.',
  [['label', 'City']],
  {
    actions: [
      ['Show matrix', () => matrix],
      ['Current state', (f) => f.getA11yState()],
    ],
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
