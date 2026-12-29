import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const CHECKS = {
  cidr: [
    '10.0.0.0/16',
    (text: string) => /^(\d{1,3}\.){3}\d{1,3}\/(\d|[12]\d|3[0-2])$/.test(text),
    'Write a network such as 10.0.0.0/16.',
  ],
  even: [
    '4',
    (text: string) => Number(text) % 2 === 0,
    'Write an even number.',
  ],
  reserved: [
    'mine',
    (text: string) => !['admin', 'root'].includes(text),
    'That word is reserved.',
  ],
} as const;

const example: Example = {
  featureId: 'PROP-A12-F07',
  title: 'custom validators',
  description:
    'Rules of your own domain. They must not change the value, and their messages should make sense read alone.',
  expectedBehavior:
    'Invalid input shows what the validator says; one that throws says it failed to run.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('example', 'validator', 'cidr', ['cidr', 'even', 'reserved']),
    choice('format', 'it returns', 'string', ['string', 'object', 'array']),
    check('throws', 'it throws'),
  ],
  sources: validationSources(
    '{ validation: {} } // { value: { validation: { validators: [(value, context) => null] } } }',
  ),
  async render(target, values) {
    const kind = String(values['example']) as keyof typeof CHECKS;
    const [value, isValid, message] = CHECKS[kind];
    const answer = () => {
      if (values['format'] === 'object') return { message, ruleId: kind };
      if (values['format'] === 'array') return [{ message }];
      return message;
    };
    const validator = (typed: never) => {
      if (values['throws']) throw new Error('simulated');
      return isValid(String(typed)) ? null : answer();
    };
    const { api, log } = await renderValidationGrid(target, {
      value: { value, note: 'free text' },
      descriptors: { value: { validation: { validators: [validator] } } },
    });
    api.on('validatorError', ({ path }) => log(`validatorError: ${path}`));
    log(`validator: ${isValid.toString()}`);
  },
};

export default example;
