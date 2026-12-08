import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F13',
  'Selection behavior: toggle vs replace with modifiers',
  'A plain click replaces the selection; Ctrl or Cmd+click toggles.',
  {
    attributes: [multi, ['selection-behavior', 'replace']],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
