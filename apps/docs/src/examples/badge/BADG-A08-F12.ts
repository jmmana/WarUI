import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F12',
  title: 'Testing utilities per framework',
  description:
    'setBadgeData applies a model and waits for the render, interactWithBadge runs a public action and returns its result and the war-change detail, and readBadge reads the public state. They work with any test runner and touch no internal markup.',
  expectedBehavior: 'The helper performs the action and logs it.',
  controls: [
    {
      name: 'helper',
      label: 'Helper',
      type: 'select',
      default: 'interactWithBadge',
      options: [
        { value: 'setBadgeData', label: 'setBadgeData' },
        { value: 'interactWithBadge', label: 'interactWithBadge' },
        { value: 'readBadge', label: 'readBadge' },
      ],
    },
  ],
  apiName: 'warTestUtils, setData(), interact()',
  label: '',
  attributes: (v) => [['value', '1']],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    if (v.helper === 'setBadgeData') {
      await m.setBadgeData(el, { value: 9, variant: 'danger' });
      log.push('setBadgeData({ value: 9, variant: danger })');
    } else if (v.helper === 'interactWithBadge') {
      log.push(
        `interactWithBadge(increment, 3) -> ${JSON.stringify(m.interactWithBadge(el, 'increment', 3))}`,
      );
    } else {
      log.push(`readBadge -> ${JSON.stringify(m.readBadge(el))}`);
    }
    el.dataset.report = log.join('\n');
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '1']],
  sourceExtra:
    "await setBadgeData(badge, { value: 9 });\ninteractWithBadge(badge, 'increment', 3);",
});
