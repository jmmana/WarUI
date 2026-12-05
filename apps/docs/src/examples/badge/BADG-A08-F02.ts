import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F02',
  title: 'React integration',
  description:
    'The generated WarBadge component takes the same props as the attributes and calls onWarChange (a typed CustomEvent) for changes. In controlled mode the host state is the source of truth and is written back to value; in uncontrolled mode the badge keeps its own count.',
  expectedBehavior: 'The state panel follows the component in both modes.',
  controls: [
    {
      name: 'controlled',
      label: 'Controlled mode',
      type: 'boolean',
      default: true,
    },
  ],
  apiName: '<WarBadge />, onWarChange',
  label: '',
  attributes: (v) => [['value', '1']],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    const state = { count: 1 };
    m.listenBadge(el, 'war-change', (event) => {
      if (v.controlled) {
        state.count = Number(event.detail.value);
        el.value = state.count;
      }
      log.push(`onWarChange -> ${event.detail.value}`);
    });
    el.increment();
    el.increment();
    el.dataset.report = [
      ...log,
      `host state: ${state.count}`,
      `badge value: ${String(el.value)}`,
    ].join('\n');
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '1']],
  sourceExtra:
    '// <WarBadge value={count} onWarChange={(e) => setCount(e.detail.value)} />',
});
