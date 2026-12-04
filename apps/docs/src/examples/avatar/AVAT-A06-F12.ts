import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F12',
    title: 'Export tokens with CSP nonce',
    description: 'Avatar theme tokens can be exported as CSS and installed with a Content Security Policy nonce.',
    expectedBehavior: 'The nonce-bearing style contains the selected custom properties and is removable.',
    controls: [],
    render(target) {
      const output = target.ownerDocument.createElement('pre');
      const component = customElements.get('war-avatar') as (typeof HTMLElement & { exportTokens?: (tokens: object) => string; applyTokens?: (root: Document, tokens: object, options: { nonce: string }) => () => void }) | undefined;
      if (!component?.exportTokens || !component.applyTokens) {
        output.textContent = 'Token helpers are unavailable.';
        target.append(output);
        return;
      }
      const tokens = { '--war-avatar-radius': '0.75rem' };
      output.textContent = component.exportTokens(tokens);
      const remove = component.applyTokens(target.ownerDocument, tokens, { nonce: 'war-avatar-demo' });
      target.append(output);
      target.addEventListener('DOMNodeRemoved', remove, { once: true });
    },
  },
  [],
);
