import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F01',
  title: 'Plain JavaScript usage',
  description:
    'war-badge is a standard custom element: attributes and properties stay in sync, events are bubbling composed CustomEvents, and nothing needs a framework. Listen with addEventListener or the typed listenBadge helper.',
  expectedBehavior:
    'The badge reacts to the attribute and the log lists the events it fired.',
  controls: [
    {
      name: 'variant',
      label: 'Variant attribute',
      type: 'select',
      default: 'success',
      options: [
        { value: 'primary', label: 'primary' },
        { value: 'success', label: 'success' },
        { value: 'warning', label: 'warning' },
        { value: 'danger', label: 'danger' },
      ],
    },
    {
      name: 'step',
      label: 'Increment by',
      type: 'number',
      default: 2,
      min: 1,
      max: 10,
    },
  ],
  apiName: '<war-badge>, addEventListener',
  label: '',
  attributes: (v) => [
    ['value', '3'],
    ['variant', String(v.variant)],
  ],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    m.listenBadge(el, 'war-change', (event) =>
      log.push(`war-change ${JSON.stringify(event.detail)}`),
    );
    el.increment(Number(v.step));
    el.dataset.report = log.join('\n');
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [
    ['value', '3'],
    ['variant', 'success'],
  ],
  sourceExtra:
    "badge.addEventListener('war-change', (event) => console.log(event.detail));",
});
