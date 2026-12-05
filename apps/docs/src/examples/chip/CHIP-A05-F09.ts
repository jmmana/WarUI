import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'In forced-colors and high-contrast modes, borders, selection check marks, status glyphs, disabled states, and focus rings rely on CSS system colours and non-colour indicators rather than colour alone.',
    expectedBehavior:
      'Switching preview mode keeps selected, status, invalid, and disabled chips clearly distinguishable without colour.',
    controls: [
      choice('preview', 'Preview mode', 'high-contrast', [
        'default',
        'high-contrast',
        'forced-colors-sim',
      ]),
    ],
    render(target, { preview }) {
      const doc = target.ownerDocument;
      const themeAttr: [string, string | true][] =
        preview === 'default' ? [] : [['theme', 'high-contrast']];

      const selected = chip(doc, '', [
        ['label', 'Selected filter'],
        ['variant', 'filter'],
        ['selected', true],
        ...themeAttr,
      ]);
      const status = chip(doc, '', [
        ['label', 'Build failed'],
        ['status', 'failed'],
        ...themeAttr,
      ]);
      const invalid = chip(doc, '', [
        ['label', 'Invalid input'],
        ['variant', 'input'],
        ['invalid', true],
        ...themeAttr,
      ]);
      const disabled = chip(doc, '', [
        ['label', 'Disabled'],
        ['variant', 'filter'],
        ['disabled', true],
        ...themeAttr,
      ]);

      const wrapper = row(doc, selected, status, invalid, disabled);
      if (preview === 'forced-colors-sim') {
        wrapper.style.padding = 'var(--war-space-sm)';
        wrapper.style.background = 'Canvas';
        wrapper.style.color = 'CanvasText';
        wrapper.style.border = '1px solid CanvasText';
        for (const el of [status, invalid]) {
          el.style.setProperty('--war-chip-background', 'ButtonFace');
          el.style.setProperty('--war-chip-foreground', 'ButtonText');
          el.style.setProperty('--war-chip-border', 'ButtonText');
        }
        selected.style.setProperty('--war-chip-background', 'Highlight');
        selected.style.setProperty('--war-chip-foreground', 'HighlightText');
        selected.style.setProperty('--war-chip-border', 'HighlightText');
        disabled.style.setProperty('--war-chip-background', 'ButtonFace');
        disabled.style.setProperty('--war-chip-foreground', 'GrayText');
        disabled.style.setProperty('--war-chip-border', 'GrayText');
      }
      target.append(wrapper);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'High contrast'],
      ['variant', 'filter'],
      ['selected', true],
      ['theme', 'high-contrast'],
    ]),
);
