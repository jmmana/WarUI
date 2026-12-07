import {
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
    featureId: 'TEXTA-A03-F08',
    title: 'Spellcheck and autocorrect control',
    description:
      'Controls browser spellcheck, autocorrect, autocapitalize, and autocomplete per field, automatically applying off defaults in code mode.',
    expectedBehavior:
      'Switching code mode or individual toggles updates the underlying textarea spellcheck and capitalization attributes.',
    controls: [
      check('codeMode', 'Code mode defaults', true),
      check('spellcheck', 'Spellcheck', false),
      check('autocorrect', 'Autocorrect', false),
      choice('autocapitalize', 'Autocapitalize', 'off', [
        'off',
        'sentences',
        'words',
        'characters',
      ]),
    ],
    render(target, { codeMode, spellcheck, autocorrect, autocapitalize }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Configuration input'],
        ['spellcheck', String(Boolean(spellcheck))],
        ['autocorrect', autocorrect ? 'on' : 'off'],
        ['autocapitalize', String(autocapitalize)],
        ['value', 'const apiEndpoint = "/v1/tokens";'],
      ];
      if (codeMode) attrs.push(['code-mode', true]);
      const el = textArea(doc, '', attrs);
      const status = readout(doc, '');
      void el.updateComplete.then(() => {
        const ta = el.shadowRoot?.querySelector('textarea');
        status.textContent = `spellcheck="${ta?.getAttribute('spellcheck')}" · autocorrect="${ta?.getAttribute('autocorrect')}" · autocapitalize="${ta?.getAttribute('autocapitalize')}"`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Configuration input'],
      ['code-mode', true],
      ['spellcheck', 'false'],
      ['autocapitalize', 'off'],
    ]),
);
