import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F27',
  'State change stream and inspector',
  'Changes arrive as events that an inspector can list.',
  {
    attributes: [['label', 'State change stream and inspector']],
    options: ['One', 'Two', 'Three'],
    state: () => `'listen to war-select-change to build the stream'`,
  },
);
