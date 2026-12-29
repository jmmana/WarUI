import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F12',
  title: 'localized messages',
  description:
    'Messages of a language, with {label}, {min}, {max} and {actual}.',
  expectedBehavior:
    'Changing the locale rewrites every message without running the rules.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('locale', 'locale', 'en', ['en', 'de', 'ar', 'ja']),
    check('template', 'own template for min'),
    check('fn', 'function message'),
  ],
  sources: validationSources(
    "{ validation: { locale: 'de', validationMessages: { min: '{label} below {min}' } } }",
  ),
  async render(target, values) {
    const { applyLocaleMessages } =
      await import('@warlockcode/warui/components/property-grid/create-property-grid-api');
    applyLocaleMessages('de', {
      propertyGridRuleRequired: '{label} ist erforderlich.',
      propertyGridRuleMin: 'Mindestens {min} erforderlich.',
    });
    applyLocaleMessages('ar', {
      propertyGridRuleRequired: '{label} مطلوب.',
      propertyGridRuleMin: 'يجب ألا يقل عن {min}.',
    });
    applyLocaleMessages('ja', {
      propertyGridRuleRequired: '{label}は必須です。',
      propertyGridRuleMin: '{min}以上にしてください。',
    });
    const { grid } = await renderValidationGrid(target, {
      value: { name: '', amount: 2, code: 'abcdef' },
      descriptors: {
        name: { validation: { required: true } },
        amount: {
          validation: {
            min: 1000,
            ...(values['fn'] && {
              messages: {
                min: (params: { min?: unknown }, locale: string) =>
                  `${locale}: ${String(params.min)}`,
              },
            }),
          },
        },
        code: { validation: { maxLength: 3, pattern: '^\\d+$' } },
      },
      options: {
        validation: {
          ...(values['template'] && {
            validationMessages: { min: '{label} below {min}' },
          }),
        },
      },
    });
    grid.locale = String(values['locale']);
  },
};

export default example;
