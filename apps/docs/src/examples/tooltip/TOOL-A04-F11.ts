import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F11',
    title: 'Tour-ready tips',
    description: 'Use numbered tour steps with Previous, Next and Skip.',
    expectedBehavior:
      'Start the tour, advance a step and use Previous to go back. Skip ends the tour.',
    controls: [check('extra', 'Include confirmation', true)],
    render(target, { extra }) {
      const { button, guide } = demo(target);
      const choose = button('Choose'),
        review = button('Review'),
        confirm = button('Confirm');
      const steps = [
        { target: choose, text: 'Choose the records.' },
        { target: review, text: 'Review your selection.' },
      ];
      if (extra) steps.push({ target: confirm, text: 'Confirm the update.' });
      const hint = guide(choose, { steps });
      button('Start tour', () => {
        hint.step = 0;
        void hint.show();
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [],
      "guide.steps = [{ text: 'Choose the records.' }, { text: 'Review your selection.' }];",
    ),
);
