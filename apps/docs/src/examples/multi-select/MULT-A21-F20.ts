import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F20',
  'Blazor prerendering and render modes',
  'Static output shows the chips; interactivity starts once hydrated is true.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'State',
        (f) => ({
          hydrated: f.hydrated,
          chips: f.shadowRoot?.querySelectorAll('[part~=chip]').length,
        }),
      ],
    ],
  },
);
