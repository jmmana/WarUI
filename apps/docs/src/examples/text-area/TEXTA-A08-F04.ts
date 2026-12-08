import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A08-F04',
    title: 'Density and size scales',
    description:
      'Offers `compact`, `comfortable`, and `spacious` density independently from `sm`, `md`, and `lg` sizes while preserving accessible targets.',
    expectedBehavior:
      'Spacing and font sizes adjust independently while interactive controls remain usable.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { density, size }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Independent density and size', [
        ['label', 'Density & size'],
        ['density', String(density)],
        ['size', String(size)],
        ['clearable', true],
      ]);
      const status = readout(
        doc,
        `Density: ${String(density)} | Size: ${String(size)}`,
      );
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Independent density and size', [
      ['label', 'Density & size'],
      ['density', 'compact'],
      ['size', 'lg'],
    ]),
);
