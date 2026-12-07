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
    featureId: 'TEXTA-A08-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'Provides sequential, diverging, and colour-blind-safe categorical palettes (`okabe-ito`) with non-color cues on limit meters.',
    expectedBehavior:
      'Switching palettes updates limit meter tokens while preserving shape and text indicators.',
    controls: [
      choice('palette', 'Palette', 'okabe-ito', [
        'okabe-ito',
        'blues',
        'orange-blue',
        'brand',
      ]),
    ],
    render(target, { palette }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Palette limit preview text', [
        ['label', 'Palette preview'],
        ['palette', String(palette)],
        ['max-length', '30'],
        ['show-count', true],
      ]) as HTMLElement & { getPaletteColors?: (n?: number) => string[] };
      const status = readout(doc);
      queueMicrotask(() => {
        const colors = el.getPaletteColors?.(5) ?? [];
        status.textContent = `Palette "${String(palette)}": ${colors.join(', ')}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Palette limit preview text', [
      ['label', 'Palette preview'],
      ['palette', 'okabe-ito'],
      ['max-length', '30'],
      ['show-count', true],
    ]),
);
