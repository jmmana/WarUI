import {
  BUTTON_SIZE_TOKENS,
  type WarButtonNamedSize,
} from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export default buttonExample(
  {
    featureId: 'BUTT-A02-F01',
    title: 'Size scale (xs, sm, md, lg, xl)',
    description:
      'Five-step size scale controlling height, inline padding, font size, icon size, and gap with rem units.',
    expectedBehavior:
      'Changing the preview size updates height, padding, font size, and icon size together. Omitting size renders identically to md.',
    controls: [
      choice('size', 'Preview size', 'md', [...sizes]),
      check('leadingIcon', 'Leading icon', true),
      check('showMetrics', 'Show measured token table', true),
    ],
    render(target, { size, leadingIcon, showMetrics }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.flexWrap = 'wrap';
      row.style.alignItems = 'center';
      row.style.gap = 'var(--war-space-sm)';

      for (const s of sizes) {
        const attrs: [string, string][] = [['size', s]];
        if (leadingIcon) attrs.push(['start-icon', 'plus']);
        row.append(button(doc, s.toUpperCase(), attrs));
      }

      const previewAttrs: [string, string][] = [['size', String(size)]];
      if (leadingIcon) previewAttrs.push(['start-icon', 'plus']);
      row.append(button(doc, 'Preview', previewAttrs));
      target.append(row);

      if (showMetrics) {
        const token =
          BUTTON_SIZE_TOKENS[String(size) as WarButtonNamedSize] ??
          BUTTON_SIZE_TOKENS.md;
        const panel = doc.createElement('pre');
        panel.style.marginTop = 'var(--war-space-sm)';
        panel.style.fontSize = 'var(--war-font-size-xs)';
        panel.textContent = `size="${String(size)}" -> height=${token.height} (${token.heightPx}px), paddingInline=${token.paddingInline}, fontSize=${token.fontSize}, iconSize=${token.iconSize}, gap=${token.gap}`;
        target.append(panel);
      }
    },
  },
  (frame) =>
    buttonSource(frame, 'Continue', [
      ['size', 'lg'],
      ['start-icon', 'plus'],
    ]),
);
