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
    featureId: 'CHAT-A06-F03',
    title: 'Regenerate',
    description:
      'Regenerate asks the host for a new answer. The event carries the answer and the question that produced it. Replace mode removes the old answer when the new stream starts.',
    expectedBehavior:
      'Regenerate appears only on the last answer and never while streaming; replace mode swaps the text.',
    controls: [
      {
        name: 'mode',
        label: 'Mode',
        type: 'select',
        default: 'replace',
        options: [
          { value: 'branch', label: 'branch' },
          { value: 'replace', label: 'replace' },
        ],
      },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(
        target,
        { 'regenerate-mode': String(values.mode) },
        [
          {
            id: 'u',
            role: 'user',
            status: 'complete',
            parts: [{ type: 'text', text: 'Give me an answer.' }],
          },
          {
            id: 'a',
            role: 'assistant',
            status: 'complete',
            parts: [
              {
                type: 'text',
                text: 'Here is an answer you can copy or regenerate.',
              },
            ],
          },
        ],
      );
      chat.addEventListener(
        'war-chat-regenerate',
        () => void chat.streamFrom(fakeStream('A freshly regenerated answer.')),
      );
    },
  },
  (frame) => chatSource(frame, [['regenerate-mode', 'replace']]),
);
