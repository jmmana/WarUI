import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F03',
  title: 'Angular integration',
  description:
    'The generated Angular wrapper binds [value] and emits (valueChange) with the new count, so two-way [(value)] and ngModel stay in sync with the component.',
  expectedBehavior: 'The model follows the component through the binding.',
  controls: [
    {
      name: 'binding',
      label: 'Binding',
      type: 'select',
      default: 'two-way',
      options: [
        { value: 'one-way', label: 'one-way' },
        { value: 'two-way', label: 'two-way' },
      ],
    },
  ],
  apiName: '[value], (valueChange), ngModel',
  label: '',
  attributes: (v) => [['value', '4']],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    let model = 4;
    m.listenBadge(el, 'war-change', (event) => {
      log.push(`(valueChange) ${event.detail.value}`);
      if (v.binding === 'two-way') model = Number(event.detail.value);
    });
    el.increment(3);
    el.dataset.report = [
      ...log,
      `model: ${model}`,
      `badge value: ${String(el.value)}`,
    ].join('\n');
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '4']],
  sourceExtra: '// <war-badge-angular [(value)]="count"></war-badge-angular>',
});
