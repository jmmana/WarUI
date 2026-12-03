import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

const tones = ['primary', 'neutral', 'success', 'warning', 'danger', 'info'];

export default chipExample(
  {
    featureId: 'CHIP-A03-F01',
    title: 'Colour variants',
    description:
      'Semantic tones come from design tokens, so contrast holds in light, dark, forced-colour and print output. The tone attribute carries the colour; unknown values are ignored.',
    expectedBehavior:
      'Choosing a tone recolours the chip; an unknown tone shows the default chip.',
    controls: [choice('tone', 'Tone', 'success', [...tones, 'unknown'])],
    render(target, { tone }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          chip(doc, '', [
            ['label', String(tone)],
            ['tone', String(tone)],
            ['appearance', 'soft'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'success'],
      ['tone', 'success'],
      ['appearance', 'soft'],
    ]),
);
