import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F11',
    title: 'Imperative API',
    description:
      'Exposes copy(), reset(), and focus() methods that are safe before mount, handle concurrent calls cleanly, and return typed results.',
    expectedBehavior:
      'Use the external Copy, Reset, and Focus buttons to control the WarCopyButton imperatively.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = copyButton(target, 'Target button', [
        ['value', 'IMPERATIVE-API-DEMO'],
        ['success-duration', '0'],
      ]);
      const bar = doc.createElement('div');
      bar.setAttribute(
        'style',
        'display:flex;gap:0.5rem;margin-block-start:0.5rem;flex-wrap:wrap',
      );
      const copyBtn = doc.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = 'Call copy()';
      copyBtn.addEventListener('click', () => {
        void (el.copy as () => Promise<unknown>)();
      });

      const resetBtn = doc.createElement('button');
      resetBtn.type = 'button';
      resetBtn.textContent = 'Call reset()';
      resetBtn.addEventListener('click', () => {
        (el.reset as () => void)();
      });

      const focusBtn = doc.createElement('button');
      focusBtn.type = 'button';
      focusBtn.textContent = 'Call focus()';
      focusBtn.addEventListener('click', () => {
        el.focus();
      });

      bar.append(copyBtn, resetBtn, focusBtn);
      target.append(bar);
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Target button',
      [['value', 'IMPERATIVE-API-DEMO']],
      '// await el.copy(); el.reset(); el.focus();',
    ),
);
