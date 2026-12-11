import {
  warMultiSelectExample,
  pointerOption,
  pointerDocument,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F07',
  'Auto-scroll during drag-to-select',
  'While a drag is near the top or bottom edge of the panel, the list scrolls faster the closer the pointer gets.',
  [['drag-select', '']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 100 }, (_, i) => `Item ${i + 1}`);
      f.show();
    },
    actions: [
      [
        'Press Item 1',
        (f) => pointerOption(f, 'Item 1', 'pointerdown', { buttons: 1 }),
      ],
      [
        'Hold near the bottom edge',
        async (f) => {
          const box = f.shadowRoot
            ?.querySelector('[part=listbox]')
            ?.getBoundingClientRect();
          document.dispatchEvent(
            new MouseEvent('pointermove', {
              clientY: (box?.bottom ?? 0) - 2,
              buttons: 1,
            }),
          );
          await new Promise((r) => setTimeout(r, 200));
          return {
            scrollTop: f.shadowRoot?.querySelector('[part=listbox]')?.scrollTop,
          };
        },
      ],
      ['Release', (f) => pointerDocument(f, 'pointerup')],
    ],
  },
);
