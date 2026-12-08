import {
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F07',
    title: 'Clear and copy buttons',
    description:
      'Displays accessible Clear and Copy buttons only when non-empty and applicable, with live copy feedback and undoable clearing.',
    expectedBehavior:
      'Clicking Copy copies text and displays confirmation; clicking Clear empties the field (hidden in read-only mode).',
    controls: [
      check('clearable', 'Clearable', true),
      check('copyButton', 'Copy button', true),
      check('readOnly', 'Read only', false),
    ],
    render(target, { clearable, copyButton, readOnly }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Shareable snippet'],
        ['value', 'pnpm --filter @warlockcode/warui run build'],
      ];
      if (clearable) attrs.push(['clearable', true]);
      if (copyButton) attrs.push(['copy-button', true]);
      if (readOnly) attrs.push(['readonly', true]);
      const el = textArea(doc, '', attrs);
      const status = readout(doc, 'Use Clear or Copy in the corner actions.');
      el.addEventListener('war-text-area-copy', (e) => {
        const d = (e as CustomEvent<{ success: boolean }>).detail;
        status.textContent = d.success
          ? 'Copied text to clipboard.'
          : 'Clipboard write failed.';
      });
      el.addEventListener('war-text-area-clear', () => {
        status.textContent = 'Field cleared.';
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Shareable snippet'],
      ['clearable', true],
      ['copy-button', true],
    ]),
);
