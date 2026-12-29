import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F08',
  'Shift+Arrow resize within limits',
  'Shift with an arrow resizes the panel and stops at its limits.',
  {
    code: '{ resizeStep: 1 }',
    isEditing: true,
    setup({ keys, s, toggle, select, range, watch }) {
      const limits = (name: 'minW' | 'maxW' | 'minH' | 'maxH', value: number) =>
        range(name, 1, 12, value, (next) =>
          s.updateItem('revenue', { [name]: next }),
        );
      limits('minW', 2);
      limits('maxW', 8);
      limits('minH', 1);
      limits('maxH', 6);
      range('Resize step', 1, 3, 1, (resizeStep) =>
        keys.setOptions({ resizeStep }),
      );
      select('Anchor', ['bottom-right', 'top-left'], 'bottom-right', (value) =>
        keys.setOptions({ resizeAnchor: value as never }),
      );
      toggle('Require grab', false, (value) =>
        keys.setOptions({ isGrabRequiredToResize: value }),
      );
      watch('panel-resize', 'action-refused');
    },
  },
);
