import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F06',
  title: 'Lazy loading of features',
  description:
    'registerFeature(name, loader) adds a rarely used feature that loads on first use with loadFeature(); concurrent calls share one load, a failed load is contained and reported, and with lazy off features load at once.',
  expectedBehavior: 'The feature loads on first use and only once.',
  controls: [
    { name: 'lazy', label: 'Lazy', type: 'boolean', default: true },
    {
      name: 'fail',
      label: 'Make the load fail',
      type: 'boolean',
      default: false,
    },
  ],
  apiName: 'lazy, registerFeature(), loadFeature()',
  label: '',
  attributes: (v) => [
    ['value', '1'],
    ['lazy', Boolean(v.lazy) ? 'true' : 'false'],
  ],
  setup: async (el, v) => {
    el.lazy = Boolean(v.lazy);
    let loads = 0;
    el.registerFeature('chart', () => {
      loads += 1;
      return v.fail
        ? Promise.reject(new Error('chunk failed'))
        : Promise.resolve({});
    });
    const before = JSON.stringify(el.featureList);
    await Promise.all([el.loadFeature('chart'), el.loadFeature('chart')]);
    await el.updateComplete;
    el.dataset.report = `before: ${before}\nloader calls: ${loads}\nafter: ${JSON.stringify(el.featureList)}\nerror: ${el.errorState?.message ?? 'none'}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '1']],
  sourceExtra:
    "badge.registerFeature('chart', () => import('./chart.js'));\nawait badge.loadFeature('chart');",
});
