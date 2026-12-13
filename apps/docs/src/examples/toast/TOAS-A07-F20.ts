import { check, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F20',
  title: 'Programmatic announcement and live-region testing utilities',
  description: 'Speak a message without a toast and record what was spoken.',
  expectedBehavior:
    'announce() writes to the live region with no visual toast; the recorder lists text, politeness and time.',
  controls: [
    text('message', 'Message', 'Saved offline'),
    check('assertive', 'Assertive', false),
  ],
  code: "toast.announce('Saved offline', 'polite');\nconst recorder = createAnnouncementRecorder(store);",
  run({ toast, button, log, region, store, values }) {
    store.announcer.subscribe((a) =>
      log(
        `${new Date(a.at).toISOString().slice(11, 23)} [${a.politeness}] ${a.text}`,
      ),
    );
    region.setAttribute('live-regions', 'eager');
    button('announce()', () =>
      store.announce(
        String(values.message),
        values.assertive ? 'assertive' : 'polite',
      ),
    );
    button('With visual toast', () => toast(String(values.message)));
  },
});
