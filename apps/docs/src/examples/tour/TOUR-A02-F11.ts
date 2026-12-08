import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F11',
  'Animated transitions between steps',
  'The spotlight and card glide between steps with a set duration, instantly under reduced motion.',
  {
    setup: ({ s, button, show }) => {
      show();
      button('Slow (900 ms)', () => (s.duration = 900));
      button('Next', () => s.next());
      button('Reduced motion', () => (s.motion = 'reduce'));
    },
    code: "show();\nbutton('Slow (900 ms)', () => (s.duration = 900));\nbutton('Next', () => s.next());\nbutton('Reduced motion', () => (s.motion = 'reduce'));",
  },
);
