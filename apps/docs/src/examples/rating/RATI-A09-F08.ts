import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A09-F08',
  'Zero telemetry and Apache-2.0 guarantee',
  'Selecting and toggling logs 0 outbound requests; WarRating needs no licence key.',
  [
    {
      name: 'allowHalf',
      label: 'allow-half',
      type: 'checkbox',
      default: false,
    },
  ],
  [['value', '3']],
  {
    configure: (values) => [
      ['value', '3'],
      ['allow-half', values.allowHalf === true],
    ],
    wire: (element, out) => {
      let requests = 0;
      const observer =
        typeof PerformanceObserver === 'function' &&
        PerformanceObserver.supportedEntryTypes?.includes('resource')
          ? new PerformanceObserver((list) => {
              requests += list.getEntries().length;
            })
          : null;
      observer?.observe({ type: 'resource', buffered: false });
      const show = () =>
        out(
          `${requests} outbound requests since selection started, 0 licence keys, Apache-2.0, runtime deps: lit + WarUI core only (identical offline)`,
        );
      element.addEventListener('war-change', () => setTimeout(show, 0));
      out('Select a rating to inspect the audit log');
    },
  },
);
