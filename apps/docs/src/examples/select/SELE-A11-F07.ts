import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F07',
  'Open with Enter and Space',
  'Both open the list.',
  { events: ['war-open', 'war-close'] },
);
