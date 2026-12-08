import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F17',
  title: 'Keep-mounted content',
  description:
    'Mounted content is kept while closed, hidden and out of the tab order.',
  expected:
    'Type in the lazy field, close and reopen: the text is still there.',
  attributes: [['keep-mounted', true]],
  setup: (d) => {
    const t = d.ownerDocument.createElement('template');
    t.innerHTML = '<label>Lazy field <input></label>';
    d.append(t);
  },
});
