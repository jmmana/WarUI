import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F11',
  'Touch and magnification',
  'The layout stays usable.',
  {
    name: 'zoom',
    label: 'Zoom (%)',
    type: 'number',
    default: 200,
    min: 100,
    max: 400,
  },
  { 'touch-targets': '', size: 'sm' },
  (panel, value, target) => {
    target.style.fontSize = `${Number(value)}%`;
    target.style.maxInlineSize = '20rem';
  },
);
