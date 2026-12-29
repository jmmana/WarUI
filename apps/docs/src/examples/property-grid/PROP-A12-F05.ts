import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F05',
  title: 'inline messages',
  description: 'Where the messages of a property show.',
  expectedBehavior:
    'Placement changes without running the rules again; "+n more" opens the rest.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('placement', 'placement', 'below', [
      'below',
      'inline-right',
      'tooltip-only',
    ]),
    choice('max', 'messages per property', 'all', ['1', 'all']),
    check('icon', 'show icon', true),
    check('compact', 'compact'),
  ],
  sources: validationSources(
    "{ validation: { messagePlacement: 'below', maxMessagesPerProperty: 1 } }",
  ),
  async render(target, values) {
    await renderValidationGrid(target, {
      value: { code: 'A', name: '', port: 70000, title: 'Ok', size: 2 },
      descriptors: {
        code: { validation: { minLength: 3, pattern: '^[a-z]+$' } },
        name: { validation: { required: true } },
        port: { validation: { max: 65535 } },
      },
      options: {
        validation: {
          messagePlacement: values['placement'] as 'below',
          ...(values['max'] === '1' && { maxMessagesPerProperty: 1 }),
          showErrorIcon: Boolean(values['icon']),
          compact: Boolean(values['compact']),
        },
      },
    });
  },
};

export default example;
