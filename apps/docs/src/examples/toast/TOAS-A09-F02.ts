import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F02',
  title: 'Radius and spacing tokens',
  description: 'Set corner radius and spacing.',
  expectedBehavior: 'Themed changes the toast; Default restores it.',
  code: 'war-toaster {\n  --war-toast-radius: 1.5rem;\n  --war-toast-padding: 1.5rem;\n  --war-toaster-gap: 1.5rem;\n}',
  run({ toast, region, button }) {
    button('Themed', () => {
      region.style.setProperty('--war-toast-radius', '1.5rem');
      region.style.setProperty('--war-toast-padding', '1.5rem');
      region.style.setProperty('--war-toaster-gap', '1.5rem');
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
