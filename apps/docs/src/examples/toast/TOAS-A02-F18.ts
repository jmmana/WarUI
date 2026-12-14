import { choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F18',
  title: 'Safe-HTML content policy',
  description: 'Text by default; HTML only through an allowlist.',
  expectedBehavior:
    'In text mode the markup shows literally. In html mode only allowlisted tags stay and the log lists what was removed. No payload runs.',
  controls: [
    choice('mode', 'contentMode', 'html', ['text', 'html']),
    text(
      'html',
      'Content',
      '<b>Saved</b> <a href="https://example.com">view</a><img src=x onerror=alert(1)><script>alert(1)</script>',
    ),
  ],
  code: "toast(html, { contentMode: 'html' }); // built-in allowlist\ntoast(html, { contentMode: 'html', sanitize: mySanitizer });",
  run({ toast, button, log, store, values }) {
    store.onSecurity((event) =>
      log(`${event.type}: ${JSON.stringify(event.detail)}`),
    );
    button('Show', () =>
      toast(String(values.html), {
        contentMode: String(values.mode) as 'text' | 'html',
        duration: 8000,
      }),
    );
  },
});
