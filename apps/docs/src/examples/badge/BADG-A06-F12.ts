import {
  badge,
  badgeExample,
  badgeSource,
  check,
  choice,
  preformatted,
  region,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'exportTokens(theme, scope, { components, contrast }) returns every token as plain CSS text, optionally with the badge defaults and a contrast report. The badge sets its custom properties through the CSSOM, never an inline style attribute, and adopts its styles as a constructable sheet, so a strict style-src works. For browsers without adopted sheets Lit falls back to a style element that uses window.litNonce: set it once before the first element is defined.',
    expectedBehavior: 'Pressing export lists the tokens (and contrast data when selected).',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
      check('components', 'Include badge tokens', true),
      check('contrast', 'Include contrast data', true),
    ],
    api: [
      { kind: 'function', name: 'exportTokens(theme, scope, options)', type: 'string', description: 'Plain CSS custom properties.' },
      { kind: 'global', name: 'window.litNonce', description: 'Nonce for the style fallback.' },
    ],
    async render(target, { theme, components, contrast }) {
      const doc = target.ownerDocument;
      const { exportTokens } = await import('@warlockcode/warui-themes');
      const result = preformatted(doc, 'Press export.');
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Export tokens';
      button.addEventListener('click', () => {
        result.textContent = exportTokens(
          String(theme) as 'light',
          ':root',
          { components: Boolean(components), contrast: Boolean(contrast) },
        );
      });
      target.append(
        region(doc, undefined, badge(doc, 'Strict CSP', [['variant', 'success']]), button),
        result,
      );
    },
  },
  (frame) =>
    `${badgeSource(frame, 'Strict CSP', [['variant', 'success']])}\n/* exportTokens('light', ':root', { components: true, contrast: true }) */`,
);
