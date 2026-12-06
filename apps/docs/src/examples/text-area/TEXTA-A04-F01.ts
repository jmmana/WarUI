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
    featureId: 'TEXTA-A04-F01',
    title: 'Sizes and densities',
    description:
      'Provides small, medium, and large sizes plus comfortable and compact density presets controlled by tokens while keeping interactive targets usable.',
    expectedBehavior:
      'Changing size or density adjusts typography, padding, and spacing without shrinking action targets below accessible minimums.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      choice('density', 'Density', 'comfortable', ['comfortable', 'compact']),
    ],
    render(target, { size, density }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Compact form field'],
        ['size', String(size)],
        ['density', String(density)],
        ['clearable', true],
        ['value', 'Sized and spaced for dense or roomy layouts.'],
      ]);
      const status = readout(
        doc,
        `Active size: ${String(size)} · density: ${String(density)}`,
      );
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Compact form field'],
      ['size', 'sm'],
      ['density', 'compact'],
      ['clearable', true],
    ]),
);
