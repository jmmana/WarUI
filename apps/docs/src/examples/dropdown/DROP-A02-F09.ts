import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F09',
  'Rich custom content',
  'Custom controls stay interactive inside the panel.',
  {
    attributes: [['close-on-select', 'false']],
    setup: ({ drop, el }) => {
      const volume = el('input', '', { type: 'range', 'aria-label': 'Volume' });
      volume.addEventListener('keydown', (e) => e.stopPropagation());
      drop.append(volume);
    },
    code: "const volume = el('input', '', { type: 'range', 'aria-label': 'Volume' });\nvolume.addEventListener('keydown', (e) => e.stopPropagation());\ndrop.append(volume);",
  },
);
