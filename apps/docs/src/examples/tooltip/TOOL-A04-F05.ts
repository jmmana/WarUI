import {
  guideExample,
  guideSource,
  demo,
  number,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F05',
    title: 'Condition-based triggers',
    description: 'Offer a tip after a repeated interaction.',
    expectedBehavior:
      'Use the pointer action the configured number of times. The first matching condition announces the hint.',
    controls: [number('count', 'Repeats needed', 2, 1, 5)],
    render(target, { count }) {
      const { button, guide } = demo(target);
      const action = button('Pointer action');
      const hint = guide(action, {
        when: { event: 'pointer-use', count: Number(count), limit: 1 },
        content: 'Try the keyboard shortcut next time.',
      });
      action.addEventListener('click', () => {
        hint.signal('pointer-use');
      });
      button('Reset conditions', () => hint.reset());
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [['content', 'Try the keyboard shortcut next time.']],
      "guide.when = { event: 'pointer-use', count: 2, limit: 1 };",
    ),
);
