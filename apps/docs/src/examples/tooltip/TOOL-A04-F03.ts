import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F03',
    title: 'Sequenced hints',
    description: 'Move through an ordered list of hints with Next and Skip.',
    expectedBehavior:
      'Start the sequence, then follow each hint. Skip closes the rest of the sequence.',
    controls: [check('third', 'Include a third hint', true)],
    render(target, { third }) {
      const { button, guide } = demo(target);
      const edit = button('Edit'),
        review = button('Review'),
        commit = button('Commit');
      const sequence = [
        { target: edit, text: 'Edit the report.' },
        { target: review, text: 'Review the totals.' },
      ];
      if (third) sequence.push({ target: commit, text: 'Commit the update.' });
      const hint = guide(edit, { sequence });
      button('Start sequence', () => {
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
      "guide.sequence = [{ text: 'Edit the report.' }, { text: 'Review the totals.' }];",
    ),
);
