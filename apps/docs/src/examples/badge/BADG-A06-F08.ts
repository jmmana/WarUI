import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  preformatted,
  region,
} from '../../lib/badge-example.js';

const names = ['okabe-ito', 'brand', 'blues', 'orange-blue'];
const glyphs = ['●', '■', '▲', '◆', '★', '✚'];

export default badgeExample(
  {
    featureId: 'BADG-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'palettes holds sequential, diverging and categorical sets; okabe-ito, blues and orange-blue are colour-blind safe. colorScale(name, n) returns n colours (categorical sets cycle) and definePalette() adds your own. Each badge also carries a name and a distinct glyph, so colour is never the only cue.',
    expectedBehavior: 'Choosing a palette recolours the badges; the text and glyph stay the same.',
    controls: [choice('palette', 'Palette', 'okabe-ito', names)],
    api: [
      { kind: 'function', name: 'colorScale(palette, count)', type: 'string[]', description: 'Colours of a palette.' },
      { kind: 'function', name: 'definePalette(kind, colors)', description: 'Custom palette.' },
    ],
    async render(target, { palette }) {
      const doc = target.ownerDocument;
      const { colorScale, contrastRatio, palettes } = await import('@warlockcode/warui-themes');
      const name = String(palette) as keyof typeof palettes;
      const colors = colorScale(name, 6);
      const items = colors.map((color, index) => {
        const foreground =
          (contrastRatio(color, '#ffffff') ?? 0) >= (contrastRatio(color, '#000000') ?? 0)
            ? '#ffffff'
            : '#000000';
        return badge(doc, '', [
          ['text', `Group ${index + 1}`],
          ['icon', glyphs[index] ?? '●'],
          ['color', color],
          ['foreground', foreground],
        ]);
      });
      target.append(
        region(doc, undefined, ...items),
        preformatted(doc, `${palettes[name].kind}, colour-blind safe: ${palettes[name].colorBlindSafe ? 'yes' : 'no'}`),
      );
    },
  },
  (frame) =>
    `${badgeSource(frame, 'Group 1', [['icon', '●'], ['color', '#e69f00'], ['foreground', '#000000']])}\n/* colorScale('okabe-ito', 6) */`,
);
