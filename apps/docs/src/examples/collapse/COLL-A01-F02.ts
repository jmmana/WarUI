import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F02',
  'Controlled state',
  'Allow or reject a controlled request using the host setting.',
  {
    name: 'accept',
    label: 'Accept a request',
    type: 'checkbox',
    default: true,
  },
  { controlled: '' },
  (panel, value) => {
    panel.addEventListener('war-toggle-request', (event) => {
      if (value === true) panel.open = event.detail.open;
    });
  },
);
