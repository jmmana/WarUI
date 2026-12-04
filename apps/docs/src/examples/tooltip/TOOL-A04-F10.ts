import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F10',
    title: 'Wait for a dynamic target',
    description: 'Hold guidance until its target appears.',
    expectedBehavior:
      'Request the hint before showing the target. The hint appears when the target is visible and closes when it is removed.',
    controls: [check('wait', 'Wait for target', true)],
    render(target, { wait }) {
      const { button, guide, output } = demo(target);
      const anchor = button('Panel action');
      anchor.hidden = true;
      const status = output('Target hidden');
      const hint = guide(anchor, {
        waitForTarget: wait === true,
        content: 'This action is available after the panel opens.',
      });
      button('Request hint', () => {
        void hint.show().then((shown) => {
          status.textContent = shown
            ? 'Shown'
            : hint.waiting
              ? 'Waiting for target'
              : 'Target unavailable';
        });
      });
      button('Toggle target', () => {
        anchor.hidden = !anchor.hidden;
        status.textContent = anchor.hidden ? 'Target hidden' : 'Target visible';
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [
        ['wait-for-target', true],
        ['content', 'This action is available after the panel opens.'],
      ],
      '',
    ),
);
