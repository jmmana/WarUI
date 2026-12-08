import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F19',
  'Deselect by reselecting',
  'Choose the selected option again to clear it.',
  {
    attributes: [
      ['allow-deselect', true],
      ['default-value', 'apple'],
    ],
    events: ['war-change'],
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
