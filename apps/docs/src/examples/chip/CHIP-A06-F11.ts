import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
} from '../../lib/chip-example.js';
import { applyChipThemeScope, resolveChipTheme } from '@warlockcode/warui';

export default chipExample(
  {
    featureId: 'CHIP-A06-F11',
    title: 'Scoped theming and inheritance',
    description:
      'applyChipThemeScope() scopes data-war-theme and token overrides to any region without touching global styles; nested regions win locally and resolveChipTheme() supports portalled content.',
    expectedBehavior:
      'Change outer and inner region themes independently to verify nearest-scope inheritance.',
    controls: [
      choice('outerTheme', 'Outer region', 'light', ['light', 'dark', 'high-contrast']),
      choice('innerTheme', 'Inner panel', 'dark', ['light', 'dark', 'high-contrast']),
    ],
    render(target, { outerTheme, innerTheme }) {
      const doc = target.ownerDocument;
      const outer = doc.createElement('div');
      outer.style.padding = 'var(--war-space-md)';
      outer.style.borderRadius = 'var(--war-radius-lg)';
      outer.style.background = 'var(--war-color-surface)';
      outer.style.border = 'var(--war-border-width) solid var(--war-color-border)';

      const inner = doc.createElement('div');
      inner.style.marginBlockStart = 'var(--war-space-sm)';
      inner.style.padding = 'var(--war-space-sm)';
      inner.style.borderRadius = 'var(--war-radius-md)';
      inner.style.background = 'var(--war-color-surface)';
      inner.style.border = 'var(--war-border-width) solid var(--war-color-border)';

      applyChipThemeScope(
        outer,
        String(outerTheme) as 'light' | 'dark' | 'high-contrast',
      );
      applyChipThemeScope(
        inner,
        String(innerTheme) as 'light' | 'dark' | 'high-contrast',
        { '--war-chip-radius': '999px' },
      );

      const outerChip = chip(doc, '', [['label', `Outer (${String(outerTheme)})`], ['tone', 'primary'], ['appearance', 'soft']]);
      const innerChip = chip(doc, '', [['label', `Inner (${String(innerTheme)})`], ['tone', 'success'], ['appearance', 'soft']]);

      inner.append(innerChip);
      outer.append(outerChip, inner);
      target.append(
        outer,
        readout(
          doc,
          `Resolved themes — outer: ${resolveChipTheme(outerChip) ?? 'none'}, inner: ${resolveChipTheme(innerChip) ?? 'none'}`,
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Scoped chip'],
      ['tone', 'primary'],
      ['appearance', 'soft'],
    ]),
);
