import { check, choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F03',
  title: 'Locale number formatting',
  description:
    'Numbers follow the `locale`, which can differ from the page language, with compact notation through `numberFormat`.',
  expectedBehavior:
    'Pick a locale: grouping and decimal marks change; unknown locales fall back to the page language.',
  controls: [
    choice('locale', 'Locale', 'de-DE', [
      'en-US',
      'de-DE',
      'fr-FR',
      'es-CO',
      'hi-IN',
    ]),
    check('compact', 'Compact notation', false),
  ],
  render(target, { locale, compact }) {
    const { button, tip } = demo(target);
    tip(button('Visitors'), {
      value: 1234567.891,
      locale: String(locale),
      numberFormat: compact === true ? { notation: 'compact' } : undefined,
      open: true,
    });
  },
  source: '<button>Visitors</button>',
  attributes: [
    ['value', '1234567.891'],
    ['locale', 'de-DE'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'numberFormat',
      type: 'Intl.NumberFormatOptions',
      description: 'Options of the number format.',
    },
  ],
});
