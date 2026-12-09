import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F05',
  title: 'Close Button Visibility Rules',
  description:
    'Show the close button always, only when needed, on hover, or never.',
  expectedBehavior:
    'Auto hides it on a timed toast with an action. Hover shows it on hover or keyboard focus. Never removes it.',
  code: "toaster.closeButton = 'hover'; // always | auto | hover | never",
  run({ toast, button }) {
    for (const mode of ['always', 'auto', 'hover', 'never'] as const)
      button(mode, () => {
        toast.dismissAll({ animate: false });
        toast(`close button: ${mode}`, {
          closeButton: mode,
          duration: 6000,
          action: { id: 'ok', label: 'OK' },
        });
      });
  },
});
