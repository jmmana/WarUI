import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F15',
  title: 'Interop with dialogs',
  description: 'A native dialog opened from the drawer sits above it.',
  expected: 'Confirm opens over the drawer; closing it leaves the drawer open.',
  setup: (drawer, log) => {
    const dialog = drawer.ownerDocument.createElement('dialog');
    dialog.innerHTML =
      '<form method="dialog"><p>Delete item?</p><button>Done</button></form>';
    dialog.addEventListener('close', () =>
      log('dialog closed, drawer open: ' + drawer.open),
    );
    const open = drawer.ownerDocument.createElement('button');
    open.textContent = 'Confirm';
    open.onclick = () => dialog.showModal();
    drawer.append(open, dialog);
  },
});
