import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A05-F11',
  'Touch and magnification',
  'Increase the simulated magnification. The preview narrows and text grows while controls remain legible and wrap.',
  {
    name: 'zoom',
    label: 'Zoom multiplier',
    type: 'number',
    default: 1,
    min: 1,
    max: 4,
  },
  {
    type: 'first-use',
    size: 'md',
    layout: 'horizontal',
    illustration: 'no-data',
  },
  '',
  (element, value) => {
    const zoom = Math.max(1, Math.min(4, Number(value) || 1));
    element.style.maxWidth = `${Math.max(1, 100 / zoom)}%`;
    element.style.setProperty('--war-empty-state-font-size', `${zoom}rem`);
    element.size = zoom > 2 ? 'sm' : 'md';
  },
);
