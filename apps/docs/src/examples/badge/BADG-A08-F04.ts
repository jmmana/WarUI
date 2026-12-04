import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F04',
  title: 'Vue integration',
  description:
    'The generated Vue component supports v-model on value, the @war-change event and the default slot for the text, so a store and the component stay in sync.',
  expectedBehavior:
    'The store and the component hold the same value after each change.',
  controls: [
    {
      name: 'model',
      label: 'Model',
      type: 'select',
      default: 'v-model',
      options: [
        { value: 'v-model', label: 'v-model' },
        { value: 'one-way', label: 'one-way' },
      ],
    },
  ],
  apiName: 'v-model, @war-change, #slot',
  label: 'From slot',
  attributes: (v) => [['value', '2']],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    const store = { count: 2 };
    m.listenBadge(el, 'war-change', (event) => {
      log.push(`@war-change ${event.detail.value}`);
      if (v.model === 'v-model') store.count = Number(event.detail.value);
    });
    el.decrement();
    el.dataset.report = [
      ...log,
      `store: ${store.count}`,
      `badge value: ${String(el.value)}`,
    ].join('\n');
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '2']],
  sourceExtra:
    '<!-- <WarBadge v-model:value="count" @war-change="onChange">Inbox</WarBadge> -->',
});
