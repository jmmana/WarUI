import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F07',
  'Selection scrolled into view',
  'Opening shows Item 45.',
  { options: numbered, props: { value: 'Item 45' } },
);
