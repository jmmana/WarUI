import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F20',
  'Undo keyboard shortcut and expiry',
  'Ctrl or Cmd + Z undoes while the select is focused. The prompt expires after 5 seconds.',
  {
    attributes: [
      ['label', 'Recipients'],
      ['multiple', true],
    ],
    options: ['Alice', 'Bruno', 'Carla', 'Diego'],
    props: {
      value: ['Alice', 'Bruno', 'Carla'],
      undoDepth: 1,
      undoTimeout: 5000,
    },
    events: ['war-undo-expired', 'war-removal-undone'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
