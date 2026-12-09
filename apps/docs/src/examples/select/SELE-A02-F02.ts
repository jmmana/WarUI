import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F02',
  'Toggle semantics on option activation',
  'Activating an option adds it, activating it again removes it, and the list stays open.',
  {
    attributes: [multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    events: ['war-change'],
  },
);
