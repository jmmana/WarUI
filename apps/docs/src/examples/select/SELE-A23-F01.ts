import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F01',
  'Change event with source',
  'Pick an option or use the button; the log shows value, previous value and source.',
  {
    options: plain,
    actions: { 'set Mint': (el) => el.setValue('Mint') },
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
