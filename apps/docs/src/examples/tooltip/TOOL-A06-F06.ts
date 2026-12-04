import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F06',
    title: 'Status and severity',
    description:
      'Pair status color with a readable heading and a distinct icon.',
    expectedBehavior:
      'Choose a severity. The heading and icon change, and the trigger description includes the status name.',
    controls: [
      choice('severity', 'Severity', 'warning', [
        'info',
        'success',
        'warning',
        'error',
      ]),
    ],
    render(target, { severity }) {
      const { button, tip } = demo(target);
      tip(button('Review results'), {
        type:
          severity === 'info' || severity === 'success' || severity === 'error'
            ? severity
            : 'warning',
        content: 'Check the report before sending it.',
        open: true,
      });
    },
  },
  '<button type="button">Review results</button>',
  [
    ['type', 'warning'],
    ['content', 'Check the report before sending it.'],
  ],
);
