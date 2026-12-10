import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F17',
  title: 'Scroll state for the footer',
  description:
    'The drawer exposes scrolledToEnd and fires war-scroll-end, so a footer can react to how far the body was read.',
  expected:
    'Accept stays disabled until the terms are scrolled to the end; war-scroll-end is logged and Accept closes the drawer with reason accept.',
  attributes: [['placement', 'right']],
  setup: (drawer, log) => {
    const doc = drawer.ownerDocument;
    for (let i = 1; i <= 24; i++) {
      const p = doc.createElement('p');
      p.textContent = `Clause ${i}. The parties agree to the terms of this service.`;
      drawer.append(p);
    }
    const accept = doc.createElement('button');
    accept.slot = 'footer';
    accept.textContent = 'Accept';
    accept.disabled = true;
    accept.addEventListener('click', () => void drawer.hide('accept'));
    drawer.append(accept);
    drawer.addEventListener('war-scroll-end', () => {
      accept.disabled = false;
      log(`scrolledToEnd: ${drawer.scrolledToEnd}`);
    });
  },
});
