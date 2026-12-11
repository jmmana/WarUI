import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F12',
  'No eval or String-Compiled Code',
  'The component never calls eval or Function; templates are functions.',
  {
    attributes: [['label', 'No eval or String-Compiled Code']],
    options: ['One', 'Two', 'Three'],
    state: () => `'no eval, no new Function'`,
  },
);
