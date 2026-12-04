import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F10',
  title: 'Test hooks and stable selectors',
  description:
    'With testHooks on (default) the badge has stable data-testid attributes, getState() returns one plain snapshot and eventLog lists the latest events. Names and roles never depend on the test ids; set WarBadge.testHooks to false in production.',
  expectedBehavior: 'The snapshot and the log update after each action.',
  controls: [
    {
      name: 'action',
      label: 'Action',
      type: 'select',
      default: 'increment',
      options: [
        { value: 'increment', label: 'increment' },
        { value: 'decrement', label: 'decrement' },
        { value: 'reset', label: 'reset' },
        { value: 'dismiss', label: 'dismiss' },
      ],
    },
  ],
  apiName: 'data-testid, getState(), eventLog',
  label: '',
  attributes: (v) => [
    ['value', '3'],
    ['dismissible', true],
  ],
  setup: async (el, v) => {
    if (v.action === 'increment') el.increment();
    else if (v.action === 'decrement') el.decrement();
    else if (v.action === 'reset') el.reset();
    else el.dismiss();
    await el.updateComplete;
    el.dataset.report = `testid: ${el.shadowRoot?.querySelector('[data-testid]')?.getAttribute('data-testid') ?? 'none'}\nstate: ${JSON.stringify({ ...el.getState(), perf: undefined, features: undefined })}\nlog: ${el.eventLog.map((entry) => entry.type).join(', ')}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [
    ['value', '3'],
    ['dismissible', true],
  ],
  sourceExtra: 'badge.getState();\nbadge.eventLog;',
});
