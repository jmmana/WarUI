import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F12',
    title: 'Descriptions of change over time',
    description: 'Summarise what changed since the last update, on demand.',
    expectedBehavior:
      'Press update, then describe. A concise summary appears and is spoken through a polite live region.',
    controls: [check('update', 'Apply an update', true)],
    render(target, { update }) {
      const { button, stage, tip, output } = demo(target);
      const summary = output('Summary: none');
      const tooltip = tip(button('Deploy status'), {
        content: 'Build 41 passed.',
        open: true,
      });
      void tooltip.updateComplete.then(() => tooltip.describeChanges());
      if (update === true) {
        tooltip.content = 'Build 42 failed.';
        tooltip.type = 'error';
      }
      const describe = button('Describe changes', () => {
        summary.textContent = `Summary: ${tooltip.describeChanges()}`;
      });
      stage.append(describe);
    },
  },
  '<button type="button">Deploy status</button>',
  [
    ['content', 'Build 42 failed.'],
    ['type', 'error'],
  ],
);
