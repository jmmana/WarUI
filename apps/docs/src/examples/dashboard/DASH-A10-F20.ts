import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F20',
  'Static and locked panels',
  'Locked panels are reached by the arrows, refuse to move and block the others.',
  {
    code: '{}',
    isEditing: true,
    setup({ s, toggle, watch }) {
      const flag = (name: string, changes: (value: boolean) => object) =>
        toggle(name, false, (value) => s.updateItem('revenue', changes(value)));
      flag('static', (value) => ({ static: value }));
      flag('not draggable', (value) => ({ draggable: !value }));
      flag('not resizable', (value) => ({ resizable: !value }));
      s.updateItem('orders', { static: true });
      s.updateItem('traffic', { resizable: false });
      watch('action-refused');
    },
  },
);
