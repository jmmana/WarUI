import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F07',
  title: 'Stable data-testid hooks',
  description: 'Each toast carries a test id by type.',
  expectedBehavior: 'Test code can find toasts by type.',
  code: "region.shadowRoot.querySelectorAll('[data-testid=war-toast-error]');",
  run({ toast, region, button, log }) {
    button('Show two', () => {
      toast.error('Failed', { duration: 60000 });
      toast.success('Saved', { duration: 60000 });
      setTimeout(() => {
        for (const type of ['error', 'success'])
          log(
            `${type}: ${region.shadowRoot!.querySelectorAll(`[data-testid="war-toast-${type}"]`).length}`,
          );
      }, 80);
    });
  },
});
