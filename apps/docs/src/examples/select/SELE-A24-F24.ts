import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F24',
  'Server-Provided Filter Values and Counts',
  'Values and counts come from the server instead of the rows.',
  {
    attributes: [['label', 'Server-Provided Filter Values and Counts']],
    options: ['One', 'Two', 'Three'],
    state: () => `'pass the server list as options with a count per option'`,
  },
);
