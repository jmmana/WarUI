import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F23',
  'Cancellable tag removal',
  'A war-tag-remove listener that cancels the event keeps the chip.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
      f.addEventListener('war-tag-remove', (e) => {
        if ((e as CustomEvent<{ value: unknown }>).detail.value === 'Brazil')
          e.preventDefault();
      });
    },
  },
);
