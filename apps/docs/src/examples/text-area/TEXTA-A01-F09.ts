import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F09',
    title: 'Line height and font control',
    description:
      'Configures font family, size, and line height using theme tokens that honour user scaling and monospace code editing.',
    expectedBehavior:
      'Selecting monospace or changing line height updates the text rendering immediately.',
    controls: [
      choice('fontFamily', 'Font family', 'mono', ['sans', 'serif', 'mono']),
      choice('lineHeight', 'Line height', 'relaxed', ['tight', 'normal', 'relaxed']),
      choice('fontSize', 'Font size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { fontFamily, lineHeight, fontSize }) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          textArea(doc, '', [
            ['label', 'Snippet'],
            ['font-family', String(fontFamily)],
            ['line-height', String(lineHeight)],
            ['font-size', String(fontSize)],
            ['value', 'function greet(name: string) {\n  return `Hello, ${name}`;\n}'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Snippet'],
      ['font-family', 'mono'],
      ['line-height', 'relaxed'],
    ]),
);
