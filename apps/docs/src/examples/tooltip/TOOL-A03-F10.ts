import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F10',
  title: 'Formatted values and units',
  description:
    'Numbers, currencies, percentages, and dates use Intl with an explicit locale and append a spoken unit.',
  expectedBehavior: 'Choose a locale and compare the localized currency value.',
  controls: [choice('locale', 'Locale', 'en-US', ['en-US', 'de-DE', 'es-CO'])],
  render(target, { locale }) {
    const { button, tip } = demo(target);
    tip(button('Monthly revenue'), {
      value: 1234.5,
      format: 'currency',
      currency: 'USD',
      locale: String(locale),
      unit: 'per month',
      trigger: 'hover focus',
      openDelay: 0,
    });
  },
  source: '<button>Monthly revenue</button>',
  attributes: [
    ['value', '1234.5'],
    ['format', 'currency'],
    ['currency', 'USD'],
    ['locale', 'en-US'],
    ['unit', 'per month'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'format',
      type: 'number | currency | percent | date',
      description: 'Formats the numeric value with Intl.',
    },
    {
      kind: 'attribute',
      name: 'locale',
      type: 'BCP 47',
      description: 'Locale used for deterministic formatting.',
    },
    {
      kind: 'attribute',
      name: 'unit',
      type: 'string',
      description: 'Text appended to the formatted value.',
    },
  ],
});
