import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F18',
  'Keyboard-only multi-select',
  'Navigates cells with roving tabindex without changing selection, toggling with Space/Enter and selecting all with Ctrl/Cmd+A.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.show();
      await s.updateComplete;
      demo.button('ArrowRight + Space', async () => {
        const grid = s.shadowRoot?.querySelector('.myp-grid');
        grid?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        grid?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';`,
  },
);
