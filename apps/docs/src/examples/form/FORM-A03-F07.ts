import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

function getCouponProblems(value: unknown, isAll: boolean) {
  const code = String(value ?? '');
  const sum = [...code.replace(/\D/g, '')].reduce(
    (all, digit) => all + Number(digit),
    0,
  );
  const problems = [
    !code.startsWith('WAR-') && {
      key: 'prefix',
      message: 'Start the code with WAR-.',
    },
    sum % 2 !== 0 && {
      key: 'sum',
      message: 'The digits must add up to an even number.',
    },
  ].filter((problem) => !!problem);
  return isAll ? problems : (problems[0] ?? null);
}

const example: Example = {
  featureId: 'FORM-A03-F07',
  title: 'Custom validators',
  description:
    'validators[path] takes your functions: they return null, a text, a result { key, message, params, severity } or a list. context has field and getValue(path), and everything it reads is frozen. A throw becomes validatorError and fires war-form-validator-error.',
  expectedBehavior:
    'A code without WAR- or with an odd digit sum shows your message. A validator that throws shows a generic one.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'custom',
      label: 'custom validator',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'many',
      label: 'return several errors',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'boom',
      label: 'a validator that throws',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    field('a03f07', 'Coupon code', 'coupon'),
    "form.validators = {\n  coupon: (value) =>\n    String(value).startsWith('WAR-') ? null : { key: 'prefix', message: 'Start with WAR-.' },\n};",
  ),
  async render(target, values) {
    let failure: string | undefined;
    await renderFormDemo(target, {
      fields: `${field('a03f07', 'Coupon code', 'coupon')}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        validators:
          values['custom'] === false
            ? {}
            : {
                coupon: (value) => {
                  if (values['boom'] === true)
                    throw new Error('The checksum service broke.');
                  return getCouponProblems(value, values['many'] === true);
                },
              },
      },
      setup: (form) =>
        form.addEventListener('war-form-validator-error', (event) => {
          failure = String(
            (event as CustomEvent<{ error: Error }>).detail.error.message,
          );
        }),
      panel: (form) => ({ failure, errors: form.getErrors() }),
    });
  },
};

export default example;
