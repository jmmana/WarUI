import { chip, chipExample, chipSource, row } from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A06-F09',
    title: 'Typography and number styling',
    description:
      'Fonts are tokens: --war-chip-font-family, --war-chip-font-size, --war-chip-font-weight and a unitless --war-chip-font-scale. The count uses tabular figures by default and --war-chip-number-variant changes that. Sizes are in rem, so they follow the user settings; long labels are truncated, never overlapped.',
    expectedBehavior:
      'Changing the font or the scale changes the text and keeps it readable inside the chip.',
    controls: [
      {
        name: 'font',
        label: '--war-chip-font-family',
        type: 'text',
        default: 'Georgia, serif',
      },
      {
        name: 'scale',
        label: '--war-chip-font-scale',
        type: 'number',
        default: 1,
        min: 0.75,
        max: 2,
      },
    ],
    render(target, { font, scale }) {
      const doc = target.ownerDocument;
      const element = chip(doc, '', [
        ['label', 'Open issues with a rather long label'],
        ['count', '1234'],
      ]);
      if (typeof font === 'string' && font.trim())
        element.style.setProperty('--war-chip-font-family', font.trim());
      const factor = Number(scale);
      if (Number.isFinite(factor) && factor > 0)
        element.style.setProperty('--war-chip-font-scale', String(factor));
      target.append(row(doc, element));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Open issues'],
      ['count', '1234'],
    ]) + '\n\n/* war-chip { --war-chip-font-scale: 1.25; } */',
);
