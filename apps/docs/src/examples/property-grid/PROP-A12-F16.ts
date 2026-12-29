import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F16',
  title: 'error summary',
  description: 'A panel that lists what has to be fixed.',
  expectedBehavior: 'It updates as errors are fixed and shows their count.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('position', 'position', 'top', [
      'top',
      'bottom',
      'side',
      'external',
    ]),
    choice('group', 'group by', 'none', ['none', 'category', 'severity']),
    choice('when', 'show when', 'always', [
      'always',
      'afterSubmit',
      'hasErrors',
    ]),
    check('warnings', 'include warnings', true),
  ],
  sources: validationSources(
    "{ validation: { summary: { enabled: true, position: 'top' } } }",
  ),
  async render(target, values) {
    const value = {
      name: '',
      owner: '',
      port: 70000,
      host: 'Web',
      replicas: 0,
      note: 'ok',
    };
    const network = { category: 'Network' };
    const container = target.ownerDocument.createElement('div');
    await renderValidationGrid(target, {
      value,
      descriptors: {
        name: { category: 'General', validation: { required: true } },
        owner: { category: 'General', validation: { required: true } },
        port: { ...network, validation: { max: 65535 } },
        host: { ...network, validation: { pattern: '^[a-z]+$' } },
        replicas: {
          category: 'Scale',
          validation: { min: 1, severity: { min: 'warning' } },
        },
      },
      options: {
        validation: {
          summary: {
            enabled: true,
            position: values['position'] as 'top',
            container,
            groupBy: values['group'] as 'none',
            showWhen: values['when'] as 'always',
            includeSeverities: values['warnings']
              ? ['error', 'warning']
              : ['error'],
          },
        },
      },
    });
    target.append(container);
  },
};

export default example;
