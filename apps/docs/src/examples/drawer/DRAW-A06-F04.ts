import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F04',
  title: 'Extra header actions slot',
  description: 'Put controls next to the close button.',
  expected: 'Help and Pin sit in the header and log when used.',
  attributes: [['heading', 'Filters']],
  setup: (drawer, log) => {
    for (const label of ['Help', 'Pin']) {
      const button = drawer.ownerDocument.createElement('button');
      button.slot = 'header-actions';
      button.textContent = label;
      button.onclick = () => log(label);
      drawer.append(button);
    }
  },
});
