import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A05-F03',
  title: 'Offsets and Inter-Toast Gap',
  description: 'Set the distance from the edges and between toasts.',
  expectedBehavior:
    'The region moves away from the edges and the spacing changes live.',
  code: 'war-toaster { --war-toaster-offset-block: 4rem; --war-toaster-offset-inline: 2rem; --war-toaster-gap: 1.5rem; }',
  run({ toast, region, button }) {
    button('Show toast', () => toast('Spacing', { duration: 0 }));
    button('Roomy', () => {
      region.style.setProperty('--war-toaster-offset-block', '4rem');
      region.style.setProperty('--war-toaster-offset-inline', '4rem');
      region.style.setProperty('--war-toaster-gap', '1.5rem');
    });
    button('Default', () => region.removeAttribute('style'));
  },
});
