import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F19',
  'Borderless in a toolbar',
  'Quiet variant inside running text.',
  {
    attributes: [
      ['variant', 'borderless'],
      ['default-value', 'apple'],
      ['label-position', 'inline'],
    ],
  },
);
