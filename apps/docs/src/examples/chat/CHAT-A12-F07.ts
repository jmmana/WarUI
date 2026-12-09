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
    featureId: 'CHAT-A12-F07',
    title: 'Right-to-left and mixed-direction text',
    description:
      'All spacing uses logical properties. Each message takes its direction from its first strong character and keeps it while streaming.',
    expectedBehavior:
      'Arabic and Hebrew messages align to the right while English stays left, inside one list.',
    controls: [
      {
        name: 'dir',
        label: 'Page direction',
        type: 'select',
        default: 'ltr',
        options: [
          { value: 'ltr', label: 'ltr' },
          { value: 'rtl', label: 'rtl' },
        ],
      },
    ],
    render(target, values) {
      void values;
      makeChat(target, { dir: String(values.dir) }, [
        {
          id: 'e',
          role: 'assistant',
          status: 'complete',
          parts: [{ type: 'text', text: 'An English answer.' }],
        },
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          parts: [
            {
              type: 'text',
              text: 'هذه إجابة باللغة العربية مع كلمات English مختلطة.',
            },
          ],
        },
        {
          id: 'h',
          role: 'user',
          status: 'complete',
          parts: [{ type: 'text', text: 'שלום, איך אפשר לעזור?' }],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, [['dir', 'ltr']]),
);
