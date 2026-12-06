import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A02-F06',
    title: 'Line and row limits',
    description:
      'Enforces or flags maximum line count and maximum characters per line for structured inputs such as shipping addresses.',
    expectedBehavior:
      'In flag mode, extra lines or long lines show a clear error; in block mode, extra lines and overlong characters are prevented.',
    controls: [
      choice('mode', 'Line limit mode', 'flag', ['flag', 'block']),
      {
        name: 'text',
        label: 'Address lines',
        type: 'text',
        default:
          '742 Evergreen Terrace\nApt 4B\nSpringfield, OR 97477\nUnited States\nExtra line',
      },
    ],
    render(target, { mode, text }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Shipping address'],
        ['max-lines', '4'],
        ['max-line-length', '30'],
        ['line-limit-mode', String(mode)],
        ['show-lines', true],
        ['validate-on', 'always'],
        ['value', String(text)],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Shipping address'],
      ['max-lines', '4'],
      ['max-line-length', '30'],
      ['line-limit-mode', 'flag'],
      ['show-lines', true],
    ]),
);
