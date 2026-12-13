import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F15',
  title: 'Localized relative timestamps',
  description: 'Show how long ago something happened.',
  expectedBehavior:
    'The label passes through just now, seconds, minutes and hours; hover shows the absolute time.',
  controls: [
    choice('locale', 'Locale', 'en', ['en', 'es', 'de', 'ja']),
    choice('style', 'Style', 'long', ['long', 'short', 'narrow']),
    choice('offset', 'Seconds ago', '30', ['2', '30', '300', '7200']),
  ],
  code: "toast('Synced', { timestamp: Date.now() - 30000, showRelativeTime: true });",
  run({ toast, button, region, values }) {
    region.setAttribute('lang', String(values.locale));
    region.setAttribute('relative-time-refresh', '1000');
    button('Show toast', () =>
      toast('Last sync', {
        duration: 0,
        timestamp: Date.now() - Number(values.offset) * 1000,
        showRelativeTime: true,
        relativeTimeStyle: String(values.style) as 'long' | 'short' | 'narrow',
      }),
    );
  },
});
