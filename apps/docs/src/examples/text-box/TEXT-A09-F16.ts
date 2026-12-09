import { textBoxContrast } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F16',
  'Contrast across states',
  'textBoxContrast() measures the colours actually painted.',
  {
    attributes: [['required', true]],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      void (
        field as HTMLElement & { updateComplete: Promise<unknown> }
      ).updateComplete.then(() => {
        const hex = (c: string) =>
          '#' +
          (c.match(/\d+/g) ?? [])
            .slice(0, 3)
            .map((n) => Number(n).toString(16).padStart(2, '0'))
            .join('');
        const label = field.shadowRoot!.querySelector('label')!;
        const ink = getComputedStyle(label).color;
        const dark = getComputedStyle(field).colorScheme === 'dark';
        const paper = getComputedStyle(
          field.ownerDocument.body,
        ).backgroundColor;
        const back = paper.endsWith(', 0)')
          ? dark
            ? '#000000'
            : '#ffffff'
          : hex(paper);
        note.textContent =
          'Label contrast ' + textBoxContrast(hex(ink), back).toFixed(1) + ':1';
      });
    },
  },
);
