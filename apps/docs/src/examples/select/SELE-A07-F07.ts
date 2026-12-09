import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A07-F07',
  'Sticky group headers',
  'Scroll the list: the header stays on top.',
  {
    attributes: [['sticky-groups', true]],
    options: [
      { label: 'Fruit', options: numbered.slice(0, 20) },
      { label: 'Vegetables', options: numbered.slice(20, 40) },
    ],
  },
);
