import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F19',
  'Close reasons',
  'Escape, Tab, outside click and selection report their reason.',
  { events: ['war-close'] },
);
