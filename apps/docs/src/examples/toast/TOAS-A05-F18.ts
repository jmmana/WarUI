import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F18',
  title: 'z-Index and Layering with Overlays',
  description: 'Show toasts above native modal dialogs.',
  expectedBehavior:
    'Without top-layer the dialog backdrop covers the toast; with it the toast stays on top.',
  code: '<war-toaster top-layer></war-toaster>',
  run({ toast, region, button }) {
    const doc = region.ownerDocument;
    const dialog = doc.createElement('dialog');
    const close = Object.assign(doc.createElement('button'), {
      textContent: 'Close dialog',
      onclick: () => dialog.close(),
    });
    const send = Object.assign(doc.createElement('button'), {
      textContent: 'Toast from the dialog',
      onclick: () => {
        if (region.hasAttribute('top-layer'))
          (region as HTMLElement).hidePopover();
        toast('Above or below?', { duration: 5000 });
      },
    });
    dialog.append(send, close);
    region.before(dialog);
    button('Open dialog, normal layer', () => {
      region.removeAttribute('top-layer');
      region.removeAttribute('popover');
      dialog.showModal();
    });
    button('Open dialog, top layer', () => {
      region.setAttribute('top-layer', '');
      dialog.showModal();
    });
  },
});
