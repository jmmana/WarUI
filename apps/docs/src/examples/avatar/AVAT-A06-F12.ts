import { actionButton } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F12',
    title: 'Export tokens with CSP nonce',
    description: 'Avatar theme tokens can be exported as CSS and installed with a Content Security Policy nonce.',
    expectedBehavior: 'The nonce-bearing style contains the selected custom properties and is removable.',
    controls: [],
    api: [{ kind: 'static method', name: 'exportTokens()', type: 'string', description: 'Serializes default tokens, overrides and contrast results.' }, { kind: 'static method', name: 'applyTokens()', type: '(root, tokens, { nonce }) => cleanup', description: 'Installs a scoped stylesheet and returns a cleanup function.' }],
    render(target) {
      const doc = target.ownerDocument;
      const output = target.ownerDocument.createElement('pre');
      const component = customElements.get('war-avatar') as (typeof HTMLElement & { exportTokens?: (tokens: object) => string; applyTokens?: (root: Document, tokens: object, options: { nonce: string }) => () => void }) | undefined;
      if (!component?.exportTokens || !component.applyTokens) {
        output.textContent = 'Token helpers are unavailable.';
        target.append(output);
        return;
      }
      const tokens = { '--war-avatar-radius': '0.75rem' };
      output.textContent = 'Press “Export tokens” to display the token CSS.';
      let remove: (() => void) | undefined;
      const exportButton = actionButton(doc, 'Export tokens', () => {
        output.textContent = component.exportTokens?.(tokens) ?? '';
        remove?.();
        remove = component.applyTokens?.(doc, tokens, { nonce: 'war-avatar-demo' });
      });
      target.append(exportButton, output);
      target.addEventListener('DOMNodeRemoved', () => remove?.(), { once: true });
    },
  },
  [],
);
