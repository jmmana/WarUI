import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F05',
  title: 'Safe URL handling for action links',
  description: 'Action links keep only allowed schemes.',
  expectedBehavior:
    'The safe link opens. The javascript: link is dropped, rendered as a plain action and logged as blocked-url.',

  code: "toast('Report ready', { actions: [{ id: 'open', label: 'Open', href: 'https://example.com' }] });",
  run({ toast, button, log, store }) {
    store.onSecurity((event) => log(`${event.type}: ${String(event.detail)}`));
    button('Safe and unsafe links', () =>
      toast('Links', {
        duration: 8000,
        actions: [
          { id: 'safe', label: 'https link', href: 'https://example.com' },
          { id: 'bad', label: 'javascript link', href: 'javascript:alert(1)' },
        ],
      }),
    );
  },
});
