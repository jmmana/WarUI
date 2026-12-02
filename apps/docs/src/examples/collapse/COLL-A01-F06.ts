import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F06',
  'Initial state and reset',
  'Set a default and activate Reset after changing the panel state.',
  {
    name: 'default-open',
    label: 'Default open',
    type: 'checkbox',
    default: true,
  },
  {},
  (panel, value, target) => {
    panel.defaultOpen = value === true;
    const reset = target.ownerDocument.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Reset';
    reset.onclick = () => {
      void panel.reset();
    };
    target.append(reset);
  },
);
