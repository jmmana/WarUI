import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F17',
  'Lifecycle events',
  'war-open and war-close are logged.',
  { events: ['war-open', 'war-close'] },
);
