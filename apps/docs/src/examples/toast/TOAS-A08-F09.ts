import { check, choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F09',
  title: 'Directional icon mirroring policy',
  description: 'Only directional icons flip in right-to-left text.',
  expectedBehavior:
    'In RTL the arrow and undo icons flip; the check and warning do not. A custom icon follows its directional flag.',
  controls: [
    choice('dir', 'dir', 'rtl', ['ltr', 'rtl']),
    check('custom', 'Mark custom icon as directional', true),
  ],
  code: "toast('Next', { icon: '→' });\ntoast('Custom', { icon: customIcon, iconDirectional: true });",
  run({ toast, button, region, values }) {
    region.setAttribute('dir', String(values.dir));
    button('Show icons', () => {
      const dir = String(values.dir) as 'ltr' | 'rtl';
      toast.success('Saved (check)', { icon: '✓', dir, duration: 0 });
      toast.info('Next (arrow)', { icon: '→', dir, duration: 0 });
      toast('Undo', { icon: '↩', dir, duration: 0 });
      toast.warning('Careful (warning)', { icon: '!', dir, duration: 0 });
      toast('Custom directional', {
        icon: '▶',
        iconDirectional: Boolean(values.custom),
        dir,
        duration: 0,
      });
    });
  },
});
