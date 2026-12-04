import {
  guideExample,
  guideSource,
  demo,
  number,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F06',
    title: 'Frequency caps and priorities',
    description:
      'Cap a set of hints and give the more important hint first access.',
    expectedBehavior:
      'Request both hints in the same action. When the cap only permits one, the higher-priority hint wins.',
    controls: [number('cap', 'Session limit', 1, 1, 4)],
    render(target, { cap }) {
      const { button, guide, key, output } = demo(target);
      const state = output('No requests yet.');
      const rule = { group: key, session: Number(cap) };
      const low = guide(button('Secondary action'), {
        cap: rule,
        priority: 1,
        content: 'Secondary hint',
      });
      const high = guide(button('Primary action'), {
        cap: rule,
        priority: 10,
        content: 'Primary hint',
      });
      button('Request both', () => {
        void Promise.all([low.show(), high.show()]).then(([a, b]) => {
          state.textContent =
            'Primary ' +
            (b ? 'shown' : 'held') +
            ', secondary ' +
            (a ? 'shown' : 'held');
        });
      });
      button('Reset allowance', () => {
        low.reset();
        high.reset();
        state.textContent = 'No requests yet.';
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [['content', 'Primary hint']],
      "guide.cap = { group: 'toolbar', session: 2, daily: 2 };\nguide.priority = 10;",
    ),
);
