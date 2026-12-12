import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F09',
  'Configurable step sizes and accelerator modifiers',
  'moveStep and resizeStep set how far one key press moves. Holding Ctrl multiplies it by the accelerator.',
  {
    attributes: { editable: '' },
    code: 'el.moveStep = 2;\nel.acceleratorMultiplier = 4;',
    async setup({ s, log, button, range, press }) {
      range('Move step', 1, 4, 1, (n) => {
        s.moveStep = n;
      });
      range('Accelerator', 1, 8, 4, (n) => {
        s.acceleratorMultiplier = n;
      });
      button('Move orders right', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', ' ');
        log('orders y ' + s.getPanel('orders')?.y);
      });
      button('Ctrl+Down', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown', { ctrlKey: true });
        press('orders', ' ');
        log('orders y ' + s.getPanel('orders')?.y);
      });
    },
  },
);
