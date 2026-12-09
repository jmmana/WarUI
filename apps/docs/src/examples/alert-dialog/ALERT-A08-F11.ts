import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { setDevMode } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A08-F11',
  title: 'Development diagnostics',
  description:
    'After setDevMode(true) the console explains a vague confirm label and a danger dialog that closes on the backdrop. Off by default.',
  expectedBehavior: 'Opening the dialog prints the warnings listed below it.',
  attributes: [
    ['intent', 'danger'],
    ['close-on-backdrop', true],
    ['confirm-label', 'OK'],
  ],
  configure(dialog, _status, stage) {
    const log = stage.ownerDocument.createElement('pre');
    log.setAttribute('aria-label', 'Warnings');
    stage.append(log);
    dialog.addEventListener('war-after-open', () => setDevMode(false));
    dialog.addEventListener('war-before-open', () => {
      setDevMode(true);
      const warn = console.warn;
      log.textContent = '';
      console.warn = (message: unknown) => {
        log.textContent += `${String(message)}\n`;
        warn(message);
      };
      setTimeout(() => (console.warn = warn), 500);
    });
  },
});
