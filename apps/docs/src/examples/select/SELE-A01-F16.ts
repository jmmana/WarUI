import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F16',
  'Change payload',
  'Each change reports the previous and next value.',
  { events: ['war-change'] },
);
