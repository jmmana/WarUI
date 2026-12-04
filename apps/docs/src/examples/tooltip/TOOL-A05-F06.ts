import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F06',
    title: 'Field help and validation',
    description: 'Describe a field and expose a keyboard-reachable help icon.',
    expectedBehavior:
      'Focus the input or its help button. Mark the field invalid to see the same description in the error style.',
    controls: [check('invalid', 'Invalid field')],
    render(target, { invalid }) {
      const { doc, tip } = demo(target);
      const input = doc.createElement('input');
      input.setAttribute('aria-label', 'Report year');
      input.inputMode = 'numeric';
      input.setAttribute('aria-invalid', String(invalid === true));
      tip(input, {
        pattern: 'field',
        content: 'Enter a four-digit report year.',
      });
    },
  },
  '<input aria-label="Report year" inputmode="numeric" aria-invalid="true">',
  [
    ['pattern', 'field'],
    ['content', 'Enter a four-digit report year.'],
  ],
);
