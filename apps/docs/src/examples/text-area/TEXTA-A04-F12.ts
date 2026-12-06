import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F12',
    title: 'Chat input pattern',
    description:
      'Provides an auto-growing chat composer with configurable Enter/modifier send keys, IME safety, file attachments, and a send button.',
    expectedBehavior:
      'Pressing the configured send key or clicking Send emits war-text-area-send and clears the draft; modifier+Enter inserts a newline.',
    controls: [
      choice('sendOnEnter', 'Send key', 'enter', ['enter', 'mod-enter']),
    ],
    render(target, { sendOnEnter }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Message'],
        ['pattern', 'chat'],
        ['send-on-enter', String(sendOnEnter)],
        ['placeholder', 'Write a message…'],
      ]);
      const status = readout(doc, 'Sent messages appear here.');
      el.addEventListener('war-text-area-send', (e) => {
        const d = (
          e as CustomEvent<{
            value: string;
            attachments: { name: string }[];
            trigger: string;
          }>
        ).detail;
        const attText =
          d.attachments.length > 0
            ? ` (+${d.attachments.length} attachment${d.attachments.length === 1 ? '' : 's'})`
            : '';
        status.textContent = `Sent (${d.trigger}): "${d.value}"${attText}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Message'],
      ['pattern', 'chat'],
      ['send-on-enter', 'enter'],
      ['placeholder', 'Write a message…'],
    ]),
);
