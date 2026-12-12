import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F22',
  'Configurable key bindings map',
  'Select-all moved to Ctrl+Shift+A; clear-all disabled.',
  {
    options: plain,
    attributes: [multi],
    props: { keyBindings: { selectAll: 'mod+shift+a', clearAll: '' } },
    state: (el) =>
      JSON.stringify(
        (el as { getKeyBindings?: () => unknown }).getKeyBindings?.(),
      ),
  },
);
