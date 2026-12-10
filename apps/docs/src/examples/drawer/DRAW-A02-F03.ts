import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F03',
  title: 'Two-way binding across framework adapters',
  description:
    'Each adapter binds open the idiomatic way: v-model:open, [(open)], open plus onOpenChange.',
  expected:
    'Opening or closing by any means reports one open-change, which every adapter turns into its own binding update.',
  attributes: [
    ['placement', 'right'],
    ['heading', 'Settings'],
  ],
});
