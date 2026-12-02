import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A03-F03',
    title: 'Sizes and shapes',
    description:
      'Small, medium and large sizes with rounded or pill corners. On coarse pointers every size keeps the full control height, so touch targets stay usable; sizes follow the font size, so zoom and large fonts work.',
    expectedBehavior:
      'Choosing a size or shape resizes the chip; unknown values fall back to medium and rounded.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg', 'unknown']),
      choice('shape', 'Shape', 'pill', ['rounded', 'pill', 'unknown']),
    ],
    render(target, { size, shape }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          chip(doc, '', [
            ['label', 'Design'],
            ['size', String(size)],
            ['shape', String(shape)],
            ['variant', 'filter'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Design'],
      ['size', 'md'],
      ['shape', 'pill'],
    ]),
);
