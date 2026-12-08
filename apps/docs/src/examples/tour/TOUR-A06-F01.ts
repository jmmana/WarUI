import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F01',
  'Card, modal and banner step types',
  'Steps can be a card, a centred modal or a top banner.',
  {
    setup: ({ s, button, show }) => {
      s.steps = [
        { ...s.steps[0]!, type: 'card' },
        { title: 'A modal moment', type: 'modal' },
        { title: 'A banner hint', type: 'banner' },
      ];
      show();
      button('Next', () => s.next());
    },
    code: "s.steps = [{ ...s.steps[0]!, type: 'card' }, { title: 'A modal moment', type: 'modal' }, { title: 'A banner hint', type: 'banner' }];\nshow();\nbutton('Next', () => s.next());",
  },
);
