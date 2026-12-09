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
      button('Open the wizard', () => dialog.showModal?.());
      button('Next inside', async () => {
        await inner.next();
        log(inner.getState().id);
      });
      button('Close', () => dialog.close?.());
    },
    code: "const dialog = el('dialog') as HTMLDialogElement;\nconst inner = make();\ndialog.append(inner);\nstage.append(dialog);\ninner.on('complete', () => dialog.close());\nbutton('Open the wizard', () => dialog.showModal?.());\nbutton('Next inside', async () => { await inner.next(); log(inner.getState().id); });\nbutton('Close', () => dialog.close?.());",
  },
);
