import { backToTopDesignExample } from '../../lib/back-to-top-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F12',
  title: 'Token export and CSP nonce',
  description: 'Export plain CSS tokens and configure a nonce for per-instance rules.',
  expectedBehavior: 'The nonce is attached to the component style element and exported tokens are copyable CSS.',
  controls: [{ name: 'nonce', label: 'CSP nonce', type: 'text', default: 'demo-nonce' }],
  attributes: (values) => [['nonce', String(values.nonce ?? 'demo-nonce')], ['offset', '24'], ['z-index', '12']],
  source: [['nonce', 'your-csp-nonce']],
  configure(_demo, _values, target) {
    const element = customElements.get('war-back-to-top') as (typeof HTMLElement & { exportTokens?: () => string }) | undefined;
    const output = target.ownerDocument.createElement('pre');
    output.textContent = element?.exportTokens?.() ?? 'Token export unavailable.';
    target.append(output);
  },
  api: [{ kind: 'static method', name: 'exportTokens()', type: 'string', description: 'Serializes design tokens as CSS declarations.' }],
});
