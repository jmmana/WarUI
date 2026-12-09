import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F06',
  title: 'Sticky footer region',
  description: 'Actions stay at the bottom.',
  expected: 'Save and Cancel remain visible while the body scrolls.',
  attributes: [['heading', 'Long form']],
  setup: (drawer) => {
    for (let n = 1; n <= 40; n++) {
      const row = drawer.ownerDocument.createElement('p');
      row.textContent = `Row ${n}`;
      drawer.append(row);
    }
    const save = drawer.ownerDocument.createElement('button');
    save.slot = 'footer';
    save.textContent = 'Save';
    drawer.append(save);
  },
});
