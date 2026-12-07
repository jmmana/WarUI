import {
  BUTTON_DENSITY_DELTAS,
  BUTTON_SIZE_TOKENS,
  type WarButtonDensity,
  type WarButtonNamedSize,
} from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const densities = ['compact', 'comfortable', 'spacious'] as const;
const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export default buttonExample(
  {
    featureId: 'BUTT-A02-F03',
    title: 'Density modes (compact, comfortable, spacious)',
    description:
      'Independent vertical padding and gap density modes that preserve font size across the entire size scale.',
    expectedBehavior:
      'Compact reduces height and gap while spacious increases them; font size stays constant and compact < comfortable < spacious holds at every size.',
    controls: [
      choice('density', 'Preview density', 'compact', [...densities]),
      choice('size', 'Preview size', 'md', [...sizes]),
      check('showMetrics', 'Show height comparison', true),
    ],
    render(target, { density, size, showMetrics }) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.style.display = 'grid';
      grid.style.gap = 'var(--war-space-sm)';

      for (const d of densities) {
        const row = doc.createElement('div');
        row.style.display = 'flex';
        row.style.flexWrap = 'wrap';
        row.style.alignItems = 'center';
        row.style.gap = 'var(--war-space-xs)';
        for (const s of sizes) {
          row.append(
            button(doc, `${d} ${s}`, [
              ['density', d],
              ['size', s],
              ['start-icon', 'check'],
            ]),
          );
        }
        grid.append(row);
      }

      const preview = button(doc, 'Highlighted preview', [
        ['density', String(density)],
        ['size', String(size)],
        ['variant', 'tonal'],
        ['start-icon', 'plus'],
      ]);
      preview.style.marginTop = 'var(--war-space-sm)';
      target.append(grid, preview);

      if (showMetrics) {
        const sTok =
          BUTTON_SIZE_TOKENS[String(size) as WarButtonNamedSize] ??
          BUTTON_SIZE_TOKENS.md;
        const dTok =
          BUTTON_DENSITY_DELTAS[String(density) as WarButtonDensity] ??
          BUTTON_DENSITY_DELTAS.comfortable;
        const note = doc.createElement('div');
        note.style.marginTop = 'var(--war-space-xs)';
        note.style.fontSize = 'var(--war-font-size-xs)';
        note.textContent = `Computed height: ${sTok.heightPx + dTok.heightDeltaPx}px (fontSize unchanged: ${sTok.fontSize})`;
        target.append(note);
      }
    },
  },
  (frame) =>
    buttonSource(frame, 'Filter', [
      ['density', 'compact'],
      ['size', 'md'],
    ]),
);
