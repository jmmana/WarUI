import { check, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F04',
  title: 'Accessible name and announcement composition',
  description: 'Title, message and severity become one spoken string.',
  expectedBehavior:
    'The transcript shows exactly what is written to the live region. announceText replaces it; the visual toast is unchanged.',
  controls: [
    text('title', 'Title', 'Upload failed'),
    text('message', 'Message', 'The file is too large'),
    check('prefix', 'severityPrefix', true),
    text('custom', 'announceText', ''),
  ],
  code: "toast.error('Upload failed', { description: 'Try again', announceText: 'Upload failed. Press Retry.' });",
  run({ toast, button, log, region, store, values }) {
    region.setAttribute('announce-severity', '');
    store.announcer.configure({ severityPrefix: Boolean(values.prefix) });
    store.announcer.subscribe((a) => log(`[${a.politeness}] ${a.text}`));
    button('Show toast', () =>
      toast.error(String(values.title), {
        description: String(values.message),
        announceText: String(values.custom) || undefined,
      }),
    );
  },
});
