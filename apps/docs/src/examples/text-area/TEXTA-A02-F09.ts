import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F09',
    title: 'Error and success messages',
    description:
      'Displays linked error, warning, success, and hint messages with icons below the field using configurable validation timing.',
    expectedBehavior:
      'Switching state displays the corresponding linked message and icon below the text area.',
    controls: [
      choice('state', 'Message state', 'error', [
        'hint',
        'error',
        'warn',
        'success',
      ]),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Release summary'],
        ['hint', 'Keep the summary under two sentences.'],
        ['value', 'Added dark mode tokens and RTL support.'],
      ];
      if (state === 'error') {
        attrs.push(['error', 'Include at least one migration note.']);
      } else if (state === 'warn') {
        attrs.push(['warn', 'Consider mentioning breaking changes.']);
      } else if (state === 'success') {
        attrs.push(['success', 'Release summary looks great!']);
      }
      target.append(stack(doc, textArea(doc, '', attrs)));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Release summary'],
      ['hint', 'Keep the summary under two sentences.'],
      ['success', 'Release summary looks great!'],
    ]),
);
