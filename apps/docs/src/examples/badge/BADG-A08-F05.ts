import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F05',
  title: 'Blazor integration',
  description:
    'The generated Blazor component offers @bind-Value, an OnChange callback and ChildContent. The model follows the component through the callback.',
  expectedBehavior: 'The model panel follows the component.',
  controls: [
    {
      name: 'binding',
      label: 'Binding',
      type: 'select',
      default: '@bind-Value',
      options: [
        { value: '@bind-Value', label: '@bind-Value' },
        { value: 'OnChange only', label: 'OnChange only' },
      ],
    },
  ],
  apiName: '@bind-Value, OnChange, ChildContent',
  label: '',
  attributes: (v) => [['value', '5']],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    const model = { value: 5 };
    m.listenBadge(el, 'war-change', (event) => {
      log.push(`OnChange ${event.detail.value}`);
      if (v.binding === '@bind-Value') model.value = Number(event.detail.value);
    });
    el.increment(5);
    el.dataset.report = [...log, `model.Value: ${model.value}`].join('\n');
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '5']],
  sourceExtra: '@* <WarBadge @bind-Value="count" OnChange="Changed" /> *@',
});
