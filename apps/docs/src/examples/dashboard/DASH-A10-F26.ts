import { DASHBOARD_KEYBOARD_PARITY } from '@warlockcode/warui/components/dashboard-layout/dashboard-keyboard';
import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F26',
  'Pointer and keyboard together',
  'A pointer action ends a keyboard grab, and every action has a keyboard path.',
  {
    code: '{}',
    isEditing: true,
    setup({ keys, s, log, button, press, watch }) {
      button('Simulate mixed input', () => {
        press('revenue', 'Enter');
        s.shadowRoot
          ?.querySelector('.tile')
          ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        log(`grabbed: ${keys.isGrabbed('revenue')}`);
      });
      button('Last input', () => log(s.lastInputModality));
      for (const row of DASHBOARD_KEYBOARD_PARITY)
        log(`${row.action}: ${row.pointer} | ${row.keyboard}`);
      watch('panel-grab-cancel', 'drag-start', 'drag-end');
    },
  },
);
