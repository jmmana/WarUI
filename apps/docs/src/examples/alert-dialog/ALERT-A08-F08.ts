import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F08',
  title: 'Strict Content Security Policy',
  description:
    'Styles are constructable stylesheets, so style-src self needs no unsafe-inline.',
  expectedBehavior:
    'After opening the dialog the audit reports no style tags and no violations.',
  configure(dialog, status, stage) {
    let violations = 0;
    dialog.ownerDocument.addEventListener(
      'securitypolicyviolation',
      (event) => {
        if (event.composedPath().includes(dialog)) violations++;
      },
    );
    dialog.addEventListener('war-after-open', () => {
      const modal = dialog.shadowRoot!.querySelector('war-modal')!;
      const tags = [dialog, modal].reduce(
        (sum, el) => sum + el.shadowRoot!.querySelectorAll('style').length,
        0,
      );
      stage.textContent = `Style tags: ${tags}. Violations: ${violations}.`;
    });
    status.value = '';
  },
});
