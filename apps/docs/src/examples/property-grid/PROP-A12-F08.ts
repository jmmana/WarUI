import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F08',
  title: 'trigger modes',
  description: 'When the rules run: on change, blur, commit or only on demand.',
  expectedBehavior: 'The log shows each run and why it ran.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('trigger', 'grid trigger', 'blur', [
      'change',
      'blur',
      'commit',
      'manual',
    ]),
    choice('again', 'after a first error', 'change', ['change', 'same']),
    check('email', 'Email runs on change'),
  ],
  sources: validationSources(
    "{ validation: { validationTrigger: 'blur', revalidateTrigger: 'change' } }",
  ),
  async render(target, values) {
    const trigger = values['trigger'] as 'blur';
    const { api, log } = await renderValidationGrid(target, {
      value: { name: 'api', email: 'a@b.co', port: 80, host: 'web', tag: 'x' },
      descriptors: {
        name: { validation: { required: true } },
        email: {
          validation: { pattern: '^[^@]+@[^@]+$' },
          ...(values['email'] && { validationTrigger: 'change' }),
        },
        port: { validation: { min: 1 } },
        host: { validation: { pattern: '^[a-z]+$' } },
        tag: { validation: { maxLength: 3 } },
      },
      options: {
        validation: {
          validationTrigger: trigger,
          ...(values['again'] === 'change' &&
            trigger !== 'manual' && { revalidateTrigger: 'change' }),
        },
      },
    });
    api.on('validationRun', ({ path, reason }) =>
      log(`${reason}: ${path || 'all'}`),
    );
    addButton(target, 'Validate now', () => api.validate());
  },
};

export default example;
