import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F12',
  'Keyboard range and bulk shortcuts',
  'Shift+Arrow extends the selection; Ctrl or Cmd+A toggles all.',
  {
    attributes: [multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
