import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F05',
  title: 'Swatch popover',
  expected:
    'The swatch opens a non-modal dialog. Escape returns focus; outside clicks preserve focus on another control. Open requests include their reason.',
  controls: [
    check('close', 'Close on select'),
    check('controlled', 'Controlled open'),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.closeOnSelect = Boolean(v.close);
    if (v.controlled) e.open = false;
    e.addEventListener('openChange', (event) => {
      const detail = (event as CustomEvent<{ open: boolean; reason: string }>)
        .detail;
      if (v.controlled) e.open = detail.open;
      log(`${detail.open}: ${detail.reason}`);
    });
    button('Open', () => e.show());
    button('Close', () => e.hide());
  },
});
