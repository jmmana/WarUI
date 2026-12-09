import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F16',
  'Select-all under a maximum limit',
  'Select-all stops at the maximum.',
  {
    attributes: [multi, ['select-all', true], ['max-selected', '3']],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: { 'Select all': (el) => (el.selectAllOptions as () => void)() },
  },
);
