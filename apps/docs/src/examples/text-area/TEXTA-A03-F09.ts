import {
  actions,
  check,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A03-F09',
    title: 'Paste handling and cleaning',
    description:
      'Cleans pasted text by stripping hidden control characters, normalizing line endings, trimming, and applying a paste length limit with a notice.',
    expectedBehavior:
      'Pasting messy text cleans odd characters, respects the limit, and shows an accessible notice when modified.',
    controls: [
      check('trim', 'Trim whitespace', true),
      check('normalizeLineEndings', 'Normalize CRLF to LF', true),
      choice('maxLength', 'Paste limit', '120', ['40', '120', '300']),
    ],
    render(target, { trim, normalizeLineEndings, maxLength }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Clean paste field'],
        ['hint', 'Paste rich or multi-line text, or click Simulate messy paste.'],
      ]) as HTMLElement & {
        pasteRules: {
          trim: boolean;
          normalizeLineEndings: boolean;
          stripControlChars: boolean;
          maxLength: number;
        };
      };
      el.pasteRules = {
        trim: Boolean(trim),
        normalizeLineEndings: Boolean(normalizeLineEndings),
        stripControlChars: true,
        maxLength: Number(maxLength),
      };
      const status = readout(doc, 'Waiting for paste event.');
      el.addEventListener('war-text-area-paste', (e) => {
        const d = (
          e as CustomEvent<{
            rawLength: number;
            cleanedLength: number;
            changed: boolean;
            truncated: boolean;
          }>
        ).detail;
        status.textContent = `Cleaned ${d.rawLength} → ${d.cleanedLength} chars (changed: ${d.changed}, truncated: ${d.truncated})`;
      });
      const bar = actions(doc, [
        {
          label: 'Simulate messy paste',
          onClick: () => {
            const ta = el.shadowRoot?.querySelector('textarea');
            if (!ta) return;
            const pasteEvt = new Event('paste', {
              bubbles: true,
              cancelable: true,
            }) as ClipboardEvent;
            Object.defineProperty(pasteEvt, 'clipboardData', {
              value: {
                getData: () => '  Hello\u200B from\r\n  a copied doc!  ',
              },
            });
            ta.dispatchEvent(pasteEvt);
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Clean paste field'],
      ['hint', 'Applies declarative pasteRules on clipboard paste.'],
    ]),
);
