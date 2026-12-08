import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F18',
  title: 'Destroy content on close',
  description: 'destroy-on-close removes template content after after-close.',
  expected:
    'Closing logs after-close then content-destroyed; reopening shows an empty field. It overrides keep-mounted.',
  attributes: [['destroy-on-close', true]],
  setup: (d) => {
    const t = d.ownerDocument.createElement('template');
    t.innerHTML = '<label>Lazy field <input></label>';
    d.append(t);
  },
});
