import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'BACKDROP_PALETTES gives categorical, sequential and diverging sets built from theme tokens, each entry with a non-colour marker; backdropPalette() accepts custom sets.',
    expectedBehavior: 'Each swatch shows a marker as well as a colour.',
    controls: [
      choice('palette', 'Palette', 'categorical', [
        'categorical',
        'sequential',
        'diverging',
      ]),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
      ]);
      void doc;
      void import('@warlockcode/warui').then((m) => {
        const kit = m as unknown as {
          backdropPalette(
            n: string,
          ): readonly { label: string; tone: string; marker: string }[];
          paletteColor(e: { tone: string }): string;
        };
        const row = doc.createElement('div');
        row.style.cssText = 'display:flex;gap:.5rem;margin-top:.5rem';
        for (const entry of kit.backdropPalette(String(v.palette))) {
          const chip = doc.createElement('span');
          chip.textContent = `${entry.marker} ${entry.label}`;
          chip.style.cssText = `padding:.25rem .5rem;border-radius:.25rem;background:${kit.paletteColor(entry)};color:var(--war-color-surface)`;
          row.append(chip);
        }
        demo.stage.append(row);
      });
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
    ]),
);
