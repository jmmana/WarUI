import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F15',
  'Reposition on scroll and resize',
  'Open it, then scroll the page: the side updates.',
  { options: numbered, actions: { Open: (e) => e.show() } },
);
