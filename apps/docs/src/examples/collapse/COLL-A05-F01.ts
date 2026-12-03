import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F01',
  'Role and accessible name',
  'The readout shows the computed name and description.',
  { name: 'labelled', label: 'Label', type: 'checkbox', default: true },
  {},
  (panel, value, target) => {
    const out = target.ownerDocument.createElement('output');
    target.append(out);
    if (value !== true) panel.removeAttribute('label');
    const show = () => {
      const text = panel.shadowRoot?.querySelector('#description')?.textContent;
      out.textContent = `Name: ${panel.getItemState().name}. Description: ${text}`;
    };
    void panel.updateComplete.then(show);
    panel.addEventListener('war-toggle', show);
  },
);
