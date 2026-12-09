import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F03',
  title: 'Elevation tokens',
  description: 'Set the shadow and stacking level.',
  expectedBehavior: 'Themed changes the toast; Default restores it.',
  code: 'war-toaster {\n  --war-toast-shadow: 0 1rem 2rem rgb(0 0 0 / 50%);\n  --war-toaster-z-index: 3000;\n}',
  run({ toast, region, button }) {
    button('Themed', () => {
      region.style.setProperty(
        '--war-toast-shadow',
        '0 1rem 2rem rgb(0 0 0 / 50%)',
      );
      region.style.setProperty('--war-toaster-z-index', '3000');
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
