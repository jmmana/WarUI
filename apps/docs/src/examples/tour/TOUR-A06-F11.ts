import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F11',
  'Keyboard shortcut hints in steps',
  'Shortcuts appear as key caps named for the platform.',
  {
    setup: ({ s, show }) => {
      s.steps = [
        {
          title: 'Save faster',
          text: 'Press:',
          shortcut: ['Mod', 'Shift', 'S'],
        },
      ];
      show();
    },
    code: "s.steps = [{ title: 'Save faster', text: 'Press:', shortcut: ['Mod', 'Shift', 'S'] }];\nshow();",
  },
);
