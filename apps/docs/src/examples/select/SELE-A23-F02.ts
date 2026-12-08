import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F02',
  'Open and close reasons',
  'Close with Escape, outside click, Tab or code.',
  {
    options: plain,
    actions: { open: (el) => el.show(), close: (el) => el.hide() },
    events: ['war-open', 'war-close'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
