import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F10',
    title: 'Compact toolbar labels',
    description:
      'Give icon-only tools short labels without changing their accessible names.',
    expectedBehavior:
      'Hover or tab to the toolbar buttons. The pill variant opens immediately and keeps label heights consistent.',
    controls: [check('label', 'Use pill labels', true)],
    render(target, { label }) {
      const { button, tip } = demo(target);
      for (const [icon, name] of [
        ['↧', 'Download'],
        ['↗', 'Share'],
      ]) {
        const action = button(icon);
        action.setAttribute('aria-label', name);
        tip(action, {
          variant: label === true ? 'label' : 'auto',
          content: name,
        });
      }
    },
  },
  '<button type="button" aria-label="Download">↧</button>',
  [
    ['variant', 'label'],
    ['content', 'Download'],
  ],
);
