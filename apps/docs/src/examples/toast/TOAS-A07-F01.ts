import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F01',
  title: 'Pre-rendered persistent live regions',
  description:
    'Mount the live regions before the first toast so it is announced.',
  expectedBehavior:
    'With eager mount both live nodes exist before the first click; the log shows what is written to them.',
  controls: [
    choice('mount', 'liveRegionMount', 'eager', ['eager', 'lazy', 'off']),
  ],
  code: '<war-toaster live-regions="eager"></war-toaster>',
  run({ toast, button, log, region, store, values }) {
    region.setAttribute('live-regions', String(values.mount));
    const count = () =>
      region.shadowRoot?.querySelectorAll('[aria-live]').length ?? 0;
    store.announcer.subscribe((a) => log(`${a.politeness}: ${a.text}`));
    button('Inspect live nodes', () => log(`live nodes in DOM: ${count()}`));
    button('Show first toast', () => toast('First toast'));
  },
});
