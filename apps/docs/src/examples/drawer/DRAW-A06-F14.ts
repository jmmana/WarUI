import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F14',
  title: 'Multi-view content with header back navigation',
  description: 'Swap views and offer Back in the header.',
  expected: 'Details shows a Back button that returns to the list.',
  setup: (drawer, log) => {
    const view = drawer.ownerDocument.createElement('div');
    const back = drawer.ownerDocument.createElement('button');
    back.slot = 'header-actions';
    back.textContent = 'Back';
    const next = drawer.ownerDocument.createElement('button');
    next.textContent = 'Show details';
    const show = (details: boolean) => {
      view.textContent = details ? 'Details view' : 'List view';
      back.hidden = !details;
      next.hidden = details;
      log(view.textContent);
    };
    back.onclick = () => show(false);
    next.onclick = () => show(true);
    drawer.append(back, view, next);
    show(false);
  },
});
