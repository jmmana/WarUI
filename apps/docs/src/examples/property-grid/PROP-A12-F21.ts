import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  check,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F21',
  title: 'validation API',
  description: 'Validate, query and clear from your code.',
  expectedBehavior: 'Each button prints what its method returns.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    check('focus', 'focusFirstInvalid', true),
    check('warnings', 'include warnings in getErrors', true),
  ],
  sources: validationSources(
    '{ validation: {} } // await api.validate({ focusFirstInvalid: true })',
  ),
  async render(target, values) {
    const { api, log } = await renderValidationGrid(target, {
      value: { name: '', port: 70000, timeout: 400 },
      descriptors: {
        name: { validation: { required: true } },
        port: { validation: { max: 65535 } },
        timeout: { validation: { max: 300, severity: { max: 'warning' } } },
      },
    });
    const print = async (name: string, run: () => unknown) =>
      log(`${name}: ${JSON.stringify(await run())}`);
    const errors = () =>
      values['warnings']
        ? api.getErrors()
        : api.getErrors({ severity: 'error' });
    addButton(target, 'validate()', () =>
      print('validate', () =>
        api.validate({ focusFirstInvalid: Boolean(values['focus']) }),
      ),
    );
    addButton(target, "validateProperty('port')", () =>
      print('port', () => api.validateProperty('port')),
    );
    addButton(target, 'getErrors()', () => print('getErrors', errors));
    addButton(target, 'isValid()', () => print('isValid', () => api.isValid()));
    addButton(target, 'clearErrors()', () => api.clearErrors());
  },
};

export default example;
