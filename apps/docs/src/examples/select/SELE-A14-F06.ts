import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F06',
  'Sticky group headers',
  'The header of the current group stays pinned while its options scroll.',
  {
    options: [
      { label: 'Africa', options: numbered.slice(0, 20) },
      { label: 'Asia', options: numbered.slice(20, 40) },
      { label: 'Europe', options: numbered.slice(40) },
    ],
    attributes: [['sticky-group-headers', true]],
  },
);
