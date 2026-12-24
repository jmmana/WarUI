import '@warlockcode/warui/locales/es';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f06', 'Name', 'name')}
${field('a05f06-mail', 'Mail', 'mail', 'type="email"')}`;

const example: Example = {
  featureId: 'FORM-A05-F06',
  title: 'Catalogs, overrides and locale',
  description:
    'A message comes from the rule, else messages by path or by rule key, else the catalog of the locale, which ships in English and Spanish. onMissingMessage(key, locale, path) is asked for a key with no text.',
  expectedBehavior:
    'Changing the locale rewrites the message shown without checking again; fr-CA uses the French texts when they are registered.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.locale = 'es';\nform.messages = { mail: { required: 'We reply by mail' } };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        locale: values['locale'] as string,
        messages: { mail: { required: 'We reply by mail' } },
        fields: {
          name: { rules: { required: true } },
          mail: { rules: { required: true } },
        },
      },
      panel: (form) => form.getErrors(),
      actions: {
        Check: (form) => form.validate(),
        English: (form) => (form.locale = 'en'),
        Spanish: (form) => (form.locale = 'es'),
      },
    });
  },
};

export default example;
