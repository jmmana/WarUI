import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F18',
  'Keyboard Drill Navigation',
  'Drills up with Ctrl+ArrowUp, drills down with Ctrl+ArrowDown or Enter/Space on non-deepest cells, and closes with Escape.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.show();
      await s.updateComplete;
      demo.button('Ctrl+ArrowUp (drill up)', async () => {
        s.shadowRoot
          ?.querySelector('.myp-grid')
          ?.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowUp', ctrlKey: true, bubbles: true }),
          );
        await s.updateComplete;
        log(`view=${s.getView()}`);
      });
    },
    code: `// Ctrl+ArrowUp drills up; Ctrl+ArrowDown drills down`,
  },
);
