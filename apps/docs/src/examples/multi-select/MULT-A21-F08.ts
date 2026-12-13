import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F08',
  'Angular standalone component with inputs and outputs',
  'The opened and closed events map to the Angular outputs.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Listen',
        (f) => {
          const seen: string[] = [];
          f.addEventListener('war-opened', () => seen.push('opened'));
          f.addEventListener('war-closed', () => seen.push('closed'));
          f.show();
          f.hide();
          return { seen };
        },
      ],
    ],
  },
);
