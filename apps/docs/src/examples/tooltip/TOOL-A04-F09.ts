import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F09',
    title: 'Local tip feedback',
    description: 'Accept one answer per showing and report it to the owner.',
    expectedBehavior:
      'Choose Helpful or Not helpful. The answer appears below the demo and the buttons become disabled.',
    controls: [check('feedback', 'Enable feedback', true)],
    render(target, { feedback }) {
      const { button, guide, output } = demo(target);
      const status = output('No answer yet.');
      const hint = guide(button('Review totals'), {
        feedback: feedback === true,
        content: 'Check the totals before approving.',
      });
      hint.addEventListener('war-guide-feedback', (event) => {
        status.textContent = (event as CustomEvent<{ helpful: boolean }>).detail
          .helpful
          ? 'Helpful'
          : 'Not helpful';
      });
      button('Show feedback hint', () => {
        void hint.show();
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [
        ['feedback', true],
        ['content', 'Check the totals before approving.'],
      ],
      '',
    ),
);
