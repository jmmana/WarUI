import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F01',
  'Panel below the trigger',
  'The popup opens under the trigger.',
  { actions: { Open: (e) => e.show() } },
);
