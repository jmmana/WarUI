import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F16',
  'Keyboard shortcuts for actions',
  'Ctrl or Cmd+A selects all, +Backspace clears, +Enter applies. Keys can be remapped.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: {
      confirmSelection: true,
      selectAll: true,
      showClearAll: true,
    },
    actions: {
      'select all on mod+J': (el) =>
        (el.actionShortcuts = { selectAll: 'mod+j' }),
      'shortcuts off': (el) => (el.disableShortcuts = true),
      'shortcuts on': (el) => (el.disableShortcuts = false),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
