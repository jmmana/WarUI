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
    featureId: 'TEXTA-A03-F06',
    title: 'Quick formatting shortcuts',
    description:
      'Optional formatting shortcuts wrap selection in markdown markers, indent/outdent lines, and continue or exit lists on Enter.',
    expectedBehavior:
      'Press Enter at the end of a list item to continue numbering, or select text and press Ctrl/Cmd+B or Ctrl/Cmd+I.',
    controls: [
      check('shortcuts', 'Formatting shortcuts', true),
      check('continueLists', 'Continue lists on Enter', true),
    ],
    render(target, { shortcuts, continueLists }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Markdown notes'],
        ['rows', '5'],
        ['value', '- First task\n- Second task'],
      ];
      if (shortcuts) attrs.push(['shortcuts', true]);
      if (continueLists) attrs.push(['continue-lists', true]);
      const el = textArea(doc, '', attrs);
      const docsLine = readout(
        doc,
        'Keys: Ctrl/Cmd+B (**bold**), Ctrl/Cmd+I (*italic*), Ctrl/Cmd+E (`code`), Ctrl/Cmd+] or [ (indent/outdent), Enter (continue list).',
      );
      target.append(stack(doc, el, docsLine));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Markdown notes'],
      ['shortcuts', true],
      ['continue-lists', true],
      ['rows', '5'],
    ]),
);
