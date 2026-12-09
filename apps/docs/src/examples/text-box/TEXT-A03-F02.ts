import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F02',
  'Leading and trailing icons',
  'Anything placed in the prefix and suffix slots appears inside the border.',
  {
    attributes: [['default-value', 'Search me']],
    setup(field) {
      for (const [slot, glyph] of [
        ['prefix', '🔍'],
        ['suffix', '✓'],
      ] as const) {
        const icon = field.ownerDocument.createElement('span');
        icon.slot = slot;
        icon.textContent = glyph;
        icon.setAttribute('aria-hidden', 'true');
        field.append(icon);
      }
    },
  },
);
