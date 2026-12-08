import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F16',
  title: 'Lazy first render',
  description:
    'Content inside a template child is not in the DOM until the first open.',
  expected:
    'war-content-ready is logged once, after before-open; the lazy field appears only then.',
  setup: (d) => {
    const t = d.ownerDocument.createElement('template');
    t.innerHTML = '<label>Lazy field <input></label>';
    d.append(t);
  },
});
