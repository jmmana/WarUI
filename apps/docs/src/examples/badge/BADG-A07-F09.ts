import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F09',
  title: 'Currency and unit localisation',
  description:
    'currency shows the count as money in the locale form and speaks the full currency name; unit shows an Intl unit, and unit-system converts known units to metric or imperial.',
  expectedBehavior: 'Symbols and placement follow the locale and the unit.',
  controls: [
    {
      name: 'currency',
      label: 'Currency',
      type: 'select',
      default: 'EUR',
      options: [
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' },
        { value: 'JPY', label: 'JPY' },
        { value: 'MXN', label: 'MXN' },
      ],
    },
    {
      name: 'unit',
      label: 'Unit',
      type: 'select',
      default: 'kilometer',
      options: [
        { value: 'kilometer', label: 'kilometer' },
        { value: 'celsius', label: 'celsius' },
        { value: 'percent', label: 'percent' },
        { value: 'kilogram', label: 'kilogram' },
      ],
    },
    {
      name: 'mode',
      label: 'Show',
      type: 'select',
      default: 'currency',
      options: [
        { value: 'currency', label: 'currency' },
        { value: 'unit', label: 'unit' },
      ],
    },
    {
      name: 'unitSystem',
      label: 'Unit system',
      type: 'select',
      default: 'metric',
      options: [
        { value: 'metric', label: 'metric' },
        { value: 'imperial', label: 'imperial' },
      ],
    },
  ],
  apiName: 'currency, unit, unitSystem',
  attributes: (v) => [
    ['value', '42'],
    ['locale', 'de-DE'],
    v.mode === 'currency'
      ? ['currency', String(v.currency)]
      : ['unit', String(v.unit)],
    ['unit-system', String(v.unitSystem)],
  ],
  readout: (el, v) => [
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
    `name: ${el.accessibleName}`,
  ],
  sourceAttributes: [
    ['value', '42'],
    ['locale', 'de-DE'],
    ['currency', 'EUR'],
  ],
});
