import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F09',
  title: 'Currency and unit localisation',
  description:
    "Currencies and units show in the locale's form, with `unitSystem` conversion hints and full names when spoken.",
  expectedBehavior:
    'Pick a currency or unit: symbol placement follows the locale and the spoken text uses full names.',
  controls: [
    choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'JPY', 'ZZZZZ']),
    choice('unit', 'Unit', 'kilometer', [
      'kilometer',
      'celsius',
      'kilogram',
      'per month',
    ]),
    choice('unitSystem', 'Unit system', '', ['', 'metric', 'imperial']),
  ],
  render(target, { currency, unit, unitSystem }) {
    const { button, tip } = demo(target);
    tip(button('Price'), {
      value: 12.5,
      format: 'currency',
      currency: String(currency),
      locale: 'de-DE',
      open: true,
    });
    tip(button('Distance'), {
      value: 12.5,
      unit: String(unit),
      unitSystem: String(unitSystem),
      locale: 'de-DE',
      open: true,
    });
  },
  source: '<button>Distance</button>',
  attributes: [
    ['value', '12.5'],
    ['unit', 'kilometer'],
    ['unit-system', 'imperial'],
    ['locale', 'de-DE'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'unit-system',
      type: 'metric | imperial',
      description: 'Converts a known unit to this system.',
    },
  ],
});
