import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F01',
  'Uncontrolled selection',
  'Pick an option; the element keeps it without any wiring.',
  { state: (e) => `value: ${JSON.stringify(e.value)}` },
);
