import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F02',
  title: 'Large data sets',
  description:
    'maxPoints summarises a count above it: cap shows 999+, compact shows \u22482.5M (truncated, never rounded up) and round shows \u22482,500,000. The exact number stays available to assistive technology and getState() reports that the view is summarised.',
  expectedBehavior:
    'The view stays small and says it is summarised; the exact count is still spoken.',
  controls: [
    {
      name: 'count',
      label: 'Count',
      type: 'number',
      default: 2500000,
      min: 0,
      max: 1000000000,
    },
    {
      name: 'sampling',
      label: 'Method',
      type: 'select',
      default: 'compact',
      options: [
        { value: 'cap', label: 'cap' },
        { value: 'compact', label: 'compact' },
        { value: 'round', label: 'round' },
      ],
    },
    {
      name: 'maxPoints',
      label: 'Max points',
      type: 'number',
      default: 999,
      min: 0,
      max: 100000,
    },
  ],
  apiName: 'maxPoints, sampling',
  label: '',
  attributes: (v) => [
    ['value', String(v.count)],
    ['max', '1000000000'],
    ['max-points', String(v.maxPoints)],
    ['sampling', String(v.sampling)],
  ],
  readout: (el, v) => [
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
    `summarised: ${String(el.getState().summarised)}`,
    `exact: ${String(el.value)}`,
  ],
  sourceAttributes: [
    ['value', '2500000'],
    ['max-points', '999'],
    ['sampling', 'compact'],
  ],
});
