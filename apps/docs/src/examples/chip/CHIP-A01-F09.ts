import { chip, chipExample, chipSource, row } from '../../lib/chip-example.js';

const EMAIL = '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$';

export default chipExample(
  {
    featureId: 'CHIP-A01-F09',
    title: 'Input chip (tag)',
    description:
      'An input chip represents an entered value with a remove button. Values that fail the pattern are marked invalid.',
    expectedBehavior:
      'Typing an address and pressing Enter adds a chip; duplicates are ignored, invalid addresses are marked, and the remove button or Backspace/Delete removes a chip.',
    controls: [
      { name: 'type', label: 'Type', type: 'text', default: 'ada@example.com' },
    ],
    render(target, { type }) {
      const doc = target.ownerDocument;
      const list = row(doc);
      const add = (value: string): void => {
        const text = value.trim();
        if (!text) return;
        const existing = [...list.children].some(
          (child) => child.getAttribute('value') === text,
        );
        if (existing) return;
        const el = chip(doc, '', [
          ['label', text],
          ['value', text],
          ['variant', 'input'],
          ['pattern', EMAIL],
        ]);
        el.addEventListener('war-remove', () => el.remove());
        list.append(el);
      };
      const input = doc.createElement('input');
      input.type = 'text';
      input.value = String(type);
      input.setAttribute('aria-label', 'Add an email address');
      input.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        add(input.value);
        input.value = '';
      });
      add('grace@example.com');
      add('not-an-email');
      target.append(input, list);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'ada@example.com'],
      ['variant', 'input'],
      ['pattern', '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$'],
    ]),
);
