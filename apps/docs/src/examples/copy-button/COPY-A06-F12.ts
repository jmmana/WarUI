import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'exportCopyButtonTokens() exports every base and component token as plain CSS text with contrast data. Dynamic per-instance styling uses constructable adoptedStyleSheets (or nonce-tagged <style> fallback) so zero inline style attributes are needed under strict CSP.',
    expectedBehavior:
      'Click Export tokens to inspect the full CSS token output and contrast report.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
      toggle('contrast', 'Include contrast report', true),
      textControl('nonce', 'CSP nonce', 'nonce-warui-2026'),
    ],
    api: [
      {
        kind: 'function',
        name: 'exportCopyButtonTokens(theme, scope, options)',
        type: 'string',
        description: 'Exports all base and --war-copy-* tokens with contrast data.',
      },
      {
        kind: 'attribute',
        name: 'nonce',
        type: 'string',
        description: 'CSP nonce used when falling back to a <style> element.',
      },
    ],
    async render(target, state) {
      const doc = target.ownerDocument;
      const { exportCopyButtonTokens } = await import('@warlockcode/warui');
      const el = copyButton(target, 'Strict CSP', [
        ['value', 'csp-safe-value'],
        ['nonce', String(state.nonce)],
      ]);
      el.brand = '#0f766e';
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Export tokens';
      const out = doc.createElement('pre');
      out.textContent = 'Press Export tokens.';
      btn.addEventListener('click', () => {
        out.textContent = exportCopyButtonTokens(
          String(state.theme) as 'light' | 'dark' | 'high-contrast',
          ':root',
          { components: true, contrast: Boolean(state.contrast) },
        );
      });
      target.append(btn, out);
    },
  },
  (frame) =>
    `${copyButtonSource(frame, 'Strict CSP', [
      ['value', 'csp-safe-value'],
      ['nonce', 'nonce-warui-2026'],
    ])}\n/* exportCopyButtonTokens('light', ':root', { components: true, contrast: true }) */`,
);
