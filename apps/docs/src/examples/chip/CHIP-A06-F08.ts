import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
  slotted,
} from '../../lib/chip-example.js';
import { chipPalette } from '@warlockcode/warui';

export default chipExample(
  {
    featureId: 'CHIP-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'chipPalette() provides accessible (colour-blind-safe), categorical, sequential and diverging token palettes where every category pairs a semantic tone with a non-colour marker.',
    expectedBehavior:
      'Switch palettes to preview all category chips with both semantic token tones and distinct non-colour markers.',
    controls: [
      choice('palette', 'Palette', 'accessible', [
        'accessible',
        'categorical',
        'sequential',
        'diverging',
      ]),
    ],
    render(target, { palette }) {
      const doc = target.ownerDocument;
      const entries = chipPalette(String(palette));
      const chips = entries.map((entry) => {
        const el = chip(doc, '', [
          ['label', entry.label],
          ['tone', entry.tone],
          ['appearance', entry.appearance],
        ]);
        el.append(slotted(doc, 'icon', entry.marker));
        return el;
      });
      target.append(row(doc, ...chips));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Series A'],
      ['tone', 'primary'],
      ['appearance', 'filled'],
    ]),
);
