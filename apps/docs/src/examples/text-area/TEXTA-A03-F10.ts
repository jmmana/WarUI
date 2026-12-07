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
    featureId: 'TEXTA-A03-F10',
    title: 'Drag and drop text and files',
    description:
      'Accepts dropped text and filtered text files with a visual drop highlight, size limits, caret insertion, and an accessible file picker alternative.',
    expectedBehavior:
      'Dragging over highlights the drop target; dropping a valid file inserts its text at the caret.',
    controls: [
      check('dropText', 'Accept dropped text', true),
      choice('acceptFiles', 'Accepted file types', '.txt,.md', [
        '.txt,.md',
        '.json,.csv',
        '.txt',
      ]),
    ],
    render(target, { dropText, acceptFiles }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Notes importer'],
        ['accept-files', String(acceptFiles)],
        ['max-drop-file-size', '65536'],
        ['hint', 'Drop a file onto the box or use Insert from file above.'],
      ];
      if (dropText) attrs.push(['drop-text', true]);
      const el = textArea(doc, '', attrs);
      const status = readout(doc, 'No drops yet.');
      el.addEventListener('war-text-area-drop', (e) => {
        const d = (
          e as CustomEvent<{ kind: string; fileName?: string; text: string }>
        ).detail;
        status.textContent =
          d.kind === 'file'
            ? `Inserted file "${d.fileName}" (${d.text.length} chars).`
            : `Inserted dropped text (${d.text.length} chars).`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Notes importer'],
      ['drop-text', true],
      ['accept-files', '.txt,.md'],
      ['max-drop-file-size', '65536'],
    ]),
);
