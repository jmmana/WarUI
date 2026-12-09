import {
  answerWithSources,
  button,
  chatExample,
  chatSource,
  fakeStream,
  longChat,
  makeChat,
  motionControl,
  sample,
  status,
} from '../../lib/chat-example.js';

void [
  answerWithSources,
  button,
  fakeStream,
  longChat,
  motionControl,
  sample,
  status,
];

export default chatExample(
  {
    featureId: 'CHAT-A06-F02',
    title: 'Copy message',
    description:
      'Copy writes the source text of the answer to the clipboard as markdown, plain text or both (text and HTML). war-chat-copy is cancelable and lets the host change the text.',
    expectedBehavior:
      'Pressing Copy reports the text that was copied; reasoning and tool output are excluded unless included in copyOptions.',
    controls: [
      {
        name: 'format',
        label: 'Format',
        type: 'select',
        default: 'markdown',
        options: [
          { value: 'markdown', label: 'markdown' },
          { value: 'text', label: 'text' },
          { value: 'both', label: 'both' },
        ],
      },
    ],
    render(target, values) {
      void values;
      const out = status(target, 'Nothing copied yet.');
      const chat = makeChat(target, { 'copy-format': String(values.format) }, [
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          parts: [
            { type: 'reasoning', text: 'private thoughts', done: true },
            { type: 'text', text: '**Bold** answer with `code`.' },
          ],
        },
      ]);
      chat.addEventListener('war-chat-copy', (e) => {
        out.textContent = `Copying: ${(e as CustomEvent<{ text: string }>).detail.text}`;
      });
    },
  },
  (frame) => chatSource(frame, [['copy-format', 'markdown']]),
);
