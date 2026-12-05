import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F08',
  title: 'Typed API and events',
  description:
    'The package ships .d.ts files with typed properties and a WarBadgeEventMap that gives each event its CustomEvent detail type. listenBadge infers the detail for the event name.',
  expectedBehavior: 'The event detail and its type name are shown.',
  controls: [
    {
      name: 'event',
      label: 'Event',
      type: 'select',
      default: 'war-change',
      options: [
        { value: 'war-change', label: 'war-change' },
        { value: 'war-dismiss', label: 'war-dismiss' },
        { value: 'war-interaction', label: 'war-interaction' },
      ],
    },
  ],
  apiName: 'd.ts, CustomEvent<T>',
  label: '',
  attributes: (v) => [
    ['value', '1'],
    ['dismissible', true],
  ],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    const types = {
      'war-change': 'WarBadgeChangeDetail',
      'war-dismiss': 'WarBadgeDismissDetail',
      'war-interaction': 'WarBadgeInteractionDetail',
    } as const;
    const name = String(v.event) as keyof typeof types;
    m.listenBadge(el, name, (event) =>
      log.push(`CustomEvent<${types[name]}>\n${JSON.stringify(event.detail)}`),
    );
    if (name === 'war-change') el.increment();
    else el.dismiss();
    el.dataset.report = log.join('\n');
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [
    ['value', '1'],
    ['dismissible', true],
  ],
  sourceExtra:
    "listenBadge(badge, 'war-change', (event) => event.detail.value); // number",
});
