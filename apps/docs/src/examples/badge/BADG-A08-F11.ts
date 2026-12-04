import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F11',
  title: 'Lazy loading and bundlers',
  description:
    'The element comes from one import, with sideEffects limited to registering the tag, so bundlers can drop it when unused and split it with import(). Until the import resolves the tag is a plain element with readable content.',
  expectedBehavior: 'The readout shows when the tag is defined.',
  controls: [
    {
      name: 'lazy',
      label: 'Load with import()',
      type: 'boolean',
      default: true,
    },
  ],
  apiName: 'import(), sideEffects',
  label: '',
  attributes: (v) => [['value', '2']],
  setup: async (el, v) => {
    el.dataset.report = `defined before: ${String(Boolean(customElements.get('war-badge')))}`;
    if (v.lazy) await import('@warlockcode/warui');
    el.dataset.report += `\ndefined after import(): ${String(Boolean(customElements.get('war-badge')))}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '2']],
  sourceExtra: "await import('@warlockcode/warui'); // registers <war-badge>",
});
