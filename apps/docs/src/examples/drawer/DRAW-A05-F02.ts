import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F02',
  title: 'Backdrop opacity and color',
  description: 'Change the backdrop color and strength.',
  expected: 'The backdrop uses the primary color at 60%.',
  attributes: [
    [
      'style',
      '--war-drawer-backdrop: color-mix(in srgb, var(--war-color-primary) 60%, transparent)',
    ],
  ],
});
