import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F09',
  title: 'Guard unsaved changes with before-close',
  description:
    'war-before-close fires for every reason and can keep the drawer open.',
  expected:
    'With text in the note field, Escape, backdrop and close button are refused.',
  setup: (d, log) =>
    d.addEventListener('war-before-close', (e) => {
      if (d.querySelector('input')?.value) {
        e.preventDefault();
        log('unsaved changes: clear the note first');
      }
    }),
});
