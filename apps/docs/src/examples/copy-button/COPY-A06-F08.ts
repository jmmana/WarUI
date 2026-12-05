import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'Provides sequential (blues), diverging (orange-blue) and colour-blind-safe categorical (okabe-ito) palettes, plus custom palettes via definePalette(), exposing --war-palette-N tokens for copied text preview and status.',
    expectedBehavior:
      'Pick a palette and click Copy: the palette swatches and preview/status accent tokens update.',
    controls: [
      choice('palette', 'Palette', 'okabe-ito', [
        'okabe-ito',
        'blues',
        'orange-blue',
        'brand',
      ]),
    ],
    api: [
      {
        kind: 'attribute',
        name: 'palette',
        type: 'blues | orange-blue | okabe-ito | brand',
        description: 'Applies palette tokens for preview and status indicators.',
      },
      {
        kind: 'function',
        name: 'colorScale(palette, count)',
        type: 'string[]',
        description: 'Interpolates sequential/diverging palettes or cycles categorical ones.',
      },
    ],
    async render(target, state) {
      const doc = target.ownerDocument;
      const { copyButtonColorScale, copyButtonPalettes } = await import('@warlockcode/warui');
      const name = String(state.palette) as 'okabe-ito';
      const colors = copyButtonColorScale(name, 5);
      const info = copyButtonPalettes[name];
      const swatches = doc.createElement('div');
      swatches.style.display = 'flex';
      swatches.style.gap = '0.5rem';
      swatches.style.marginBlock = '0.5rem';
      for (const hex of colors) {
        const chip = doc.createElement('span');
        chip.textContent = hex;
        chip.style.padding = '0.25rem 0.5rem';
        chip.style.borderRadius = '0.25rem';
        chip.style.border = `2px solid ${hex}`;
        swatches.append(chip);
      }
      const meta = doc.createElement('p');
      meta.textContent = `Kind: ${info.kind} | Colour-blind safe: ${info.colorBlindSafe ? 'yes' : 'no'}`;
      target.append(meta, swatches);
      copyButton(target, 'Copy with preview', [
        ['value', 'Palette token sample #42'],
        ['palette', name],
        ['preview-length', '24'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy with preview', [
      ['value', 'Palette token sample #42'],
      ['palette', 'okabe-ito'],
      ['preview-length', '24'],
    ]),
);
