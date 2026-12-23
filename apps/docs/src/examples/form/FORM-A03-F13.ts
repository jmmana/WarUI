import type { WarForm } from '@warlockcode/warui';
import '@warlockcode/warui/locales/es';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

/** German texts of the page itself, through the resolver. */
const GERMAN: Record<string, string> = {
  required: 'Dieses Feld ist erforderlich.',
  minLength: 'Mindestens {min} Zeichen.',
  min: 'Mindestens {min}.',
};

const fields = `${field('a03f13-name', 'Name', 'name')}
${field('a03f13-total', 'Total (1 500.5 or more)', 'total', 'type="number" step="any"')}`;

const example: Example = {
  featureId: 'FORM-A03-F13',
  title: 'Messages and languages',
  description:
    'A message comes from the rule, then `messages` (by path or rule key), then messageResolver(key, params, field), then the built-in text. Parameters are written as `locale` writes them, and a new locale rewrites the messages without checking again. A message may be a function, for plurals. A key with no message shows itself and warns in development.',
  expectedBehavior:
    'Switching the language rewrites the messages shown. The message of the rule wins over the resolver.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en',
      options: ['en', 'es', 'de'].map((value) => ({ value, label: value })),
    },
    {
      name: 'resolver',
      label: 'custom resolver',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'message',
      label: 'message of the name rule',
      type: 'text',
      default: '',
    },
  ],
  sources: demoSources(
    fields,
    "form.locale = 'es';\nform.messageResolver = (key, params) => (key === 'min' ? 'At least {min}.' : undefined);",
  ),
  async render(target, values) {
    const locale = String(values['locale'] ?? 'en');
    const message = String(values['message'] ?? '');
    const own = values['resolver'] === true;
    const resolve: WarForm['messageResolver'] =
      locale === 'de' || own
        ? (key) =>
            locale === 'de' ? GERMAN[key] : `Check "${key}" ({min}) failed.`
        : undefined;
    await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        locale,
        validateOn: 'change',
        fields: {
          name: {
            rules: {
              required: true,
              minLength: { value: 3, ...(message && { message }) },
            },
          },
          total: { rules: { min: 1500.5 } },
        },
        ...(resolve && { messageResolver: resolve }),
      },
      actions: {
        'Switch language': (form) => {
          form.locale = form.locale === 'es' ? 'en' : 'es';
          form.requestUpdate();
        },
      },
      panel: (form) => ({ locale: form.locale, errors: form.getErrors() }),
    });
  },
};

export default example;
