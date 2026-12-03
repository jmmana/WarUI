import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F07',
    title: 'Filter chip with check',
    description:
      'A filter chip shows a check mark when selected. Space for the check is always reserved so the layout does not shift.',
    expectedBehavior:
      'Clicking a chip shows or hides its check mark without moving the other chips.',
    controls: [check('disabled', 'Disabled')],
    render(target, { disabled }) {
      const doc = target.ownerDocument;
      const chips = [
        'Open',
        'Assigned to me',
        'Has a very long label that truncates',
      ].map((label) => {
        const attributes: [string, string | true][] = [
          ['label', label],
          ['variant', 'filter'],
        ];
        if (disabled) attributes.push(['disabled', true]);
        return chip(doc, '', attributes);
      });
      target.append(row(doc, ...chips));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Open'],
      ['variant', 'filter'],
    ]),
);
