import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F16',
  'Composition with dialogs (modal wizard)',
  'The stepper works inside a native dialog.',
  {
    setup: ({ stage, log, button, el, make }) => {
      const dialog = el('dialog') as HTMLDialogElement;
      const inner = make();
      dialog.append(inner);
      stage.append(dialog);
      inner.on('complete', () => dialog.close());
      const close = el('button', 'Close', { type: 'button' });
      close.addEventListener('click', () => dialog.close());
      dialog.append(close);
      button('Open the wizard', () => {
        dialog.showModal?.();
        log('Use Next inside the dialog.');
      });
    },
    code: "const dialog = el('dialog') as HTMLDialogElement;\nconst inner = make();\ndialog.append(inner);\nstage.append(dialog);\ninner.on('complete', () => dialog.close());\nconst close = el('button', 'Close', { type: 'button' });\nclose.addEventListener('click', () => dialog.close());\ndialog.append(close);\nbutton('Open the wizard', () => { dialog.showModal?.(); log('Use Next inside the dialog.'); });",
  },
);
