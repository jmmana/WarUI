import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F19',
  title: 'Global Action Interception and Event Stream',
  description: 'A listener sees every action first and can block it.',
  expectedBehavior:
    'While Offline is on, Retry is blocked and the handler does not run. Each event is logged.',
  code: "toaster.addEventListener('war-toast-action', (event) => {\n  if (!navigator.onLine) event.preventDefault();\n});",
  run({ toast, region, button, log }) {
    let offline = true;
    region.addEventListener('war-toast-action', (event) => {
      const { id, action } = (
        event as CustomEvent<{ id: string; action: string }>
      ).detail;
      if (offline) event.preventDefault();
      log(
        `${new Date().toLocaleTimeString()} ${id} ${action} ${offline ? 'blocked' : 'allowed'}`,
      );
    });
    button('Go online or offline', () =>
      log((offline = !offline) ? 'offline' : 'online'),
    );
    button('Show toast', () =>
      toast.error('Request failed', {
        duration: 0,
        action: {
          id: 'retry',
          label: 'Retry',
          onClick: () => log('handler ran'),
        },
      }),
    );
  },
});
