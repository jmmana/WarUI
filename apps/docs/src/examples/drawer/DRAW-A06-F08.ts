import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F08',
  title: 'Loading state overlay',
  description: 'Cover the body while data loads.',
  expected: 'Reload shows the busy overlay for two seconds.',
  attributes: [['heading', 'Report']],
  inside: [
    [
      'Reload',
      (drawer) => {
        drawer.loading = true;
        setTimeout(() => (drawer.loading = false), 2000);
      },
    ],
  ],
});
