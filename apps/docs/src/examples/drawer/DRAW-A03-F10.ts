import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F10',
  title: 'Opt-In Persisted Size',
  description: 'Remember the chosen size.',
  expected:
    'Resize, reload the page and open again: the size is kept. Forget size clears it.',
  attributes: [
    ['resizable', true],
    ['persist-key', 'docs-demo'],
  ],
  actions: [['Forget size', (drawer) => drawer.resetSize()]],
});
