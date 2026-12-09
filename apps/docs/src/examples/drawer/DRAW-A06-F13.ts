import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F13',
  title: 'Navigation-list composition recipe',
  description: 'Compose a navigation menu.',
  expected:
    'The drawer is a navigation list; choosing a link logs it and closes.',
  attributes: [
    ['heading', 'Menu'],
    ['placement', 'start'],
  ],
  setup: (drawer, log) => {
    const nav = drawer.ownerDocument.createElement('nav');
    nav.setAttribute('aria-label', 'Main');
    for (const name of ['Home', 'Projects', 'Settings']) {
      const link = drawer.ownerDocument.createElement('a');
      link.href = '#' + name.toLowerCase();
      link.textContent = name;
      link.style.display = 'block';
      link.onclick = (event) => {
        event.preventDefault();
        log('navigate: ' + name);
        void drawer.hide('navigate');
      };
      nav.append(link);
    }
    drawer.append(nav);
  },
});
