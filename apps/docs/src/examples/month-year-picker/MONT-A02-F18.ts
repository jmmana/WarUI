import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F18',
  'Keyboard range selection',
  'Supports keyboard-only range selection via Enter/Space, Arrow keys, Shift+Arrow extension respecting span limits, and Escape.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.maxSpan = 4;
      s.show();
      await s.updateComplete;
      demo.button('Select Jan–Mar via keyboard', async () => {
        const grid = s.shadowRoot?.querySelector('.myp-grid');
        grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
        grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
        grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.maxSpan = 4;`,
  },
);
