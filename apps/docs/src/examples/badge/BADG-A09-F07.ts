import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F07',
  title: 'Error boundaries and recovery',
  description:
    'A throwing formatter or render never breaks the page: the badge keeps its last good view, exposes errorState, fires war-error with the source and whether it is recoverable, and retry() shows it again.',
  expectedBehavior: 'The badge shows the error state, then recovers.',
  controls: [
    {
      name: 'fault',
      label: 'Fault',
      type: 'select',
      default: 'formatter',
      options: [
        { value: 'formatter', label: 'formatter' },
        { value: 'none', label: 'none' },
      ],
    },
    {
      name: 'retry',
      label: 'Retry after the fault',
      type: 'boolean',
      default: true,
    },
  ],
  apiName: 'war-error, errorState, retry()',
  label: '',
  attributes: (v) => [['value', '5']],
  setup: async (el, v) => {
    const events: string[] = [];
    el.addEventListener('war-error', (event) =>
      events.push(
        JSON.stringify({
          source: (event as CustomEvent).detail.source,
          recoverable: (event as CustomEvent).detail.recoverable,
        }),
      ),
    );
    if (v.fault === 'formatter')
      el.formatter = () => {
        throw new Error('formatter failed');
      };
    await el.updateComplete;
    await Promise.resolve();
    await el.updateComplete;
    const failed = `health: ${el.health}\nerror: ${JSON.stringify(el.errorState)}`;
    let recovered = '';
    if (v.retry) {
      el.formatter = undefined;
      el.retry();
      await el.updateComplete;
      recovered = `\nafter retry: ${el.health}`;
    }
    el.dataset.report = `${failed}\nevents: ${events.join(', ')}${recovered}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '5']],
  sourceExtra:
    "badge.addEventListener('war-error', (event) => console.log(event.detail.source));\nbadge.retry();",
});
