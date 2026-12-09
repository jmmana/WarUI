import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F04',
  title: 'Typography tokens',
  description: 'Set fonts and weights.',
  expectedBehavior: 'Themed changes the toast; Default restores it.',
  code: 'war-toaster {\n  --war-toast-font-family: Georgia, serif;\n  --war-toast-title-font-weight: 800;\n  --war-toast-description-font-size: 0.75rem;\n}',
  run({ toast, region, button }) {
    button('Themed', () => {
      region.style.setProperty('--war-toast-font-family', 'Georgia, serif');
      region.style.setProperty('--war-toast-title-font-weight', '800');
      region.style.setProperty('--war-toast-description-font-size', '0.75rem');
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
