import { chip, chipExample, chipSource, row } from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A06-F01',
    title: 'Design tokens',
    description:
      'Every visual detail of the chip reads a --war-chip-* token (radius, border width, padding, gap, shadow, font) with a --war-* default, so overrides cascade from the page, a theme or one element without extra specificity.',
    expectedBehavior:
      'Editing a token restyles the chip live; clearing it restores the default; an invalid value is ignored by the browser.',
    controls: [
      {
        name: 'radius',
        label: '--war-chip-radius',
        type: 'text',
        default: '0.25rem',
      },
      {
        name: 'borderWidth',
        label: '--war-chip-border-width',
        type: 'text',
        default: '2px',
      },
      {
        name: 'paddingInline',
        label: '--war-chip-padding-inline',
        type: 'text',
        default: '1rem',
      },
      {
        name: 'shadow',
        label: '--war-chip-shadow',
        type: 'text',
        default: 'var(--war-elevation-sm)',
      },
    ],
    render(target, { radius, borderWidth, paddingInline, shadow }) {
      const doc = target.ownerDocument;
      const element = chip(doc, '', [
        ['label', 'Design tokens'],
        ['variant', 'filter'],
      ]);
      const tokens: Record<string, unknown> = {
        '--war-chip-radius': radius,
        '--war-chip-border-width': borderWidth,
        '--war-chip-padding-inline': paddingInline,
        '--war-chip-shadow': shadow,
      };
      for (const [name, value] of Object.entries(tokens)) {
        if (typeof value === 'string' && value.trim())
          element.style.setProperty(name, value.trim());
      }
      target.append(row(doc, element));
    },
  },
  (frame) =>
    chipSource(frame, '', [['label', 'Design tokens']]) +
    '\n\n/* war-chip { --war-chip-radius: 0.25rem; --war-chip-border-width: 2px; } */',
);
