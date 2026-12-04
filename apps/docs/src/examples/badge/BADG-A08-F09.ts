import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F09',
  title: 'Data adapters',
  description:
    'An adapter converts the data shape the host keeps to the badge model and back (toModel, fromModel), so the display stays the same for any shape. Ready adapters exist for counts, flat rows and nested data.',
  expectedBehavior: 'The data shape changes while the display stays 7.',
  controls: [
    {
      name: 'adapter',
      label: 'Adapter',
      type: 'select',
      default: 'row',
      options: [
        { value: 'count', label: 'count' },
        { value: 'row', label: 'row' },
        { value: 'nested', label: 'nested' },
      ],
    },
  ],
  apiName: 'adapter, toModel(), fromModel()',
  label: '',
  attributes: (v) => [],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    const data =
      v.adapter === 'count'
        ? { kind: 'n', raw: 7 }
        : v.adapter === 'row'
          ? { id: 1, unread: 7, title: 'Inbox' }
          : { stats: { unread: 7 } };
    const adapter =
      v.adapter === 'count'
        ? m.badgeCountAdapter()
        : v.adapter === 'row'
          ? m.badgeRowAdapter<{ unread: number; title: string }>({
              value: 'unread',
              label: 'title',
            })
          : m.badgeDataAdapter<{ stats: { unread: number } }>(
              (d) => ({ value: d.stats.unread }),
              (d, model) => ({
                stats: { unread: model.value ?? d.stats.unread },
              }),
            );
    const model =
      v.adapter === 'count'
        ? adapter.toModel(7 as never)
        : adapter.toModel(data as never);
    m.applyBadgeBinding(el, model);
    await el.updateComplete;
    el.dataset.report = `data: ${JSON.stringify(data)}\nmodel: ${JSON.stringify(model)}\nshown: ${String(el.value)}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [],
  sourceExtra: 'applyBadgeBinding(badge, adapter.toModel(data));',
});
