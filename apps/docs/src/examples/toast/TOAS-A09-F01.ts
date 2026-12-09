import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F01',
  title: 'Colour design tokens as CSS custom properties',
  description: 'Recolor toasts with custom properties.',
  expectedBehavior: 'Themed changes the toast; Default restores it.',
  code: 'war-toaster {\n  --war-toast-bg: var(--war-color-on-surface);\n  --war-toast-fg: var(--war-color-surface);\n  --war-toast-accent: var(--war-color-primary);\n  --war-toast-info-accent: var(--war-color-primary);\n}',
  run({ toast, region, button }) {
    button('Themed', () => {
      region.style.setProperty('--war-toast-bg', 'var(--war-color-on-surface)');
      region.style.setProperty('--war-toast-fg', 'var(--war-color-surface)');
      region.style.setProperty(
        '--war-toast-accent',
        'var(--war-color-primary)',
      );
      region.style.setProperty(
        '--war-toast-info-accent',
        'var(--war-color-primary)',
      );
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
