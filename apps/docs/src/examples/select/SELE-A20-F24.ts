import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default selectDemo(
  'SELE-A20-F24',
  'Keyboard reordering',
  'Focus a chip and press Alt+arrows, Alt+Home or Alt+End.',
  {
    options: weekdays,
    attributes: [multi],
    props: { reorderableValues: true, value: ['Mon', 'Tue', 'Wed'] },
    actions: {
      'focus first chip': (el) =>
        el.shadowRoot?.querySelector<HTMLElement>('[part=tag-remove]')?.focus(),
    },
    events: ['war-reorder'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
