import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F08',
    title: 'Choice chip (single)',
    description:
      'Choice chips with the same name form a single choice: selecting one deselects the others and exposes its value.',
    expectedBehavior:
      'Clicking a chip selects it and clears the previous one; with required checked the selected chip cannot be cleared.',
    controls: [
      check('required', 'Required'),
      check('disabled', 'Disable last'),
    ],
    render(target, { required, disabled }) {
      const doc = target.ownerDocument;
      const out = doc.createElement('output');
      out.textContent = 'Size: none';
      const chips = ['S', 'M', 'L'].map((label, index) => {
        const attributes: [string, string | true][] = [
          ['label', label],
          ['value', label.toLowerCase()],
          ['variant', 'choice'],
          ['name', 'size'],
        ];
        if (required) attributes.push(['required', true]);
        if (disabled && index === 2) attributes.push(['disabled', true]);
        const el = chip(doc, '', attributes);
        el.addEventListener('war-change', (event) => {
          const detail = (
            event as CustomEvent<{ selected: boolean; value: string }>
          ).detail;
          out.textContent = `Size: ${detail.selected ? detail.value : 'none'}`;
        });
        return el;
      });
      target.append(row(doc, ...chips, out));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'S'],
      ['value', 's'],
      ['variant', 'choice'],
      ['name', 'size'],
    ]),
);
