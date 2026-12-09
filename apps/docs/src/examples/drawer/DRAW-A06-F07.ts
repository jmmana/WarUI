import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F07',
  title: 'Custom header and footer templates',
  description: 'Any markup goes in the header and footer slots.',
  expected: 'A custom header badge and two footer actions are shown.',
  setup: (drawer, log) => {
    const badge = drawer.ownerDocument.createElement('strong');
    badge.slot = 'header-actions';
    badge.textContent = '3 new';
    const footer = drawer.ownerDocument.createElement('div');
    footer.slot = 'footer';
    for (const name of ['Cancel', 'Apply']) {
      const button = drawer.ownerDocument.createElement('button');
      button.textContent = name;
      button.onclick = () => void drawer.hide(name);
      footer.append(button);
    }
    drawer.append(badge, footer);
    log('custom header and footer added');
  },
});
