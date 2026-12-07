import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A08-F12',
    title: 'Token export and strict style policies',
    description:
      'Exports all tokens as plain CSS text with contrast data via `exportTokens()` and runs under strict CSP (`strict-csp` / `nonce`) without inline style attributes.',
    expectedBehavior:
      'Clicking Export Tokens displays the full token sheet and verifies zero inline style attributes inside the shadow root.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Strict CSP safe editor', [
        ['label', 'Strict CSP & export'],
        ['strict-csp', true],
        ['nonce', 'demo-nonce'],
      ]) as HTMLElement & { exportTokens?: () => string };
      const output = readout(doc, 'Click "Export tokens" to inspect CSS output.');
      const bar = actions(doc, [
        {
          label: 'Export tokens',
          onClick: () => {
            const exported = el.exportTokens?.() ?? '';
            const inlineCount =
              el.shadowRoot?.querySelectorAll('[style]').length ?? 0;
            output.textContent = `Inline [style] attrs: ${inlineCount}\n${exported.slice(0, 260)}…`;
          },
        },
      ]);
      target.append(stack(doc, el, bar, output));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Strict CSP safe editor', [
      ['label', 'Strict CSP & export'],
      ['strict-csp', true],
      ['nonce', 'demo-nonce'],
    ]),
);
