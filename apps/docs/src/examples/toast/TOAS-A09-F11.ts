import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F11',
  title: 'Per-type styling via type tokens',
  description: 'Give each type its own accent.',
  expectedBehavior: 'Themed changes the toast; Default restores it.',
  code: 'war-toaster {\n  --war-toast-info-accent: rebeccapurple;\n  --war-toast-success-accent: teal;\n  --war-toast-error-accent: crimson;\n}',
  run({ toast, region, button }) {
    button('Themed', () => {
      region.style.setProperty('--war-toast-info-accent', 'rebeccapurple');
      region.style.setProperty('--war-toast-success-accent', 'teal');
      region.style.setProperty('--war-toast-error-accent', 'crimson');
    });
    button('Default', () => region.removeAttribute('style'));
    button('Show toast', () =>
      toast.info('Themed toast', {
        description: 'With a description',
        duration: 0,
        action: { id: 'ok', label: 'OK' },
      }),
    );
  },
});
