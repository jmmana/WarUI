import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F06',
    title: 'Selectable chip',
    description:
      'A selectable chip toggles its selected state with a clear visual change and exposes its value.',
    expectedBehavior:
      'Each click toggles the chip and prints its value and selected state; disabled chips do not toggle.',
    controls: [
      check('selected', 'Initially selected'),
      check('disabled', 'Disabled'),
    ],
    render(target, { selected, disabled }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['label', 'Red'],
        ['value', 'red'],
        ['selectable', true],
      ];
      if (selected) attributes.push(['selected', true]);
      if (disabled) attributes.push(['disabled', true]);
      const el = chip(doc, '', attributes);
      const out = doc.createElement('output');
      out.textContent = `red: ${selected ? 'selected' : 'not selected'}`;
      el.addEventListener('war-change', (event) => {
        const { selected: next, value } = (
          event as CustomEvent<{ selected: boolean; value: string }>
        ).detail;
        out.textContent = `${value}: ${next ? 'selected' : 'not selected'}`;
      });
      target.append(row(doc, el, out));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Red'],
      ['value', 'red'],
      ['selectable', true],
    ]),
);
