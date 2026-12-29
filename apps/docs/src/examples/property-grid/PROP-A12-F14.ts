import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F14',
  title: 'conditional rules',
  description:
    'Rules that depend on other values. A predicate that throws turns its rule off.',
  expectedBehavior: 'Turning on Use proxy makes Proxy URL required.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    check('proxy', 'Use proxy'),
    check('hidden', 'hide the field while inactive'),
  ],
  sources: validationSources(
    '{ validation: {} } // { url: { validation: { requiredWhen: (object) => object.proxy } } }',
  ),
  async render(target, values) {
    const proxy = Boolean(values['proxy']);
    await renderValidationGrid(target, {
      value: { proxy, url: '' },
      descriptors: {
        url: {
          ...(values['hidden'] && { hidden: !proxy }),
          validation: {
            requiredWhen: (object: { proxy: boolean }) => object.proxy,
            whenDependsOn: ['proxy'],
          },
        },
      },
    });
  },
};

export default example;
