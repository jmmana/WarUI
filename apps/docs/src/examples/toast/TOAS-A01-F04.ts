import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A01-F04',
  title: 'Declarative toast component',
  description: 'Bind a toast to state with the war-toast element.',
  expectedBehavior:
    'The toast exists while open is set; closing it clears open and fires war-open-change.',

  code: "const element = document.querySelector('war-toast');\nelement.open = true;\nelement.addEventListener('war-open-change', (e) => console.log(e.detail.reason));",
  run({ button, log, region, toasterId }) {
    const element = region.ownerDocument.createElement('war-toast');
    element.setAttribute('toaster-id', toasterId);
    element.setAttribute('message', 'Declarative toast');
    element.addEventListener('war-open-change', (event) =>
      log(
        `closed: ${(event as CustomEvent<{ reason: string }>).detail.reason}`,
      ),
    );
    region.after(element);
    button('Open', () => element.setAttribute('open', ''));
    button('Close', () => element.removeAttribute('open'));
    button('Change message', () =>
      element.setAttribute('message', 'Updated in place'),
    );
  },
});
