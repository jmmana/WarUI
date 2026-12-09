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
    featureId: 'CHAT-A06-F01',
    title: 'Action bar',
    description:
      'A bar under each finished message holds the built-in actions. It is hidden while the message streams and its space is reserved, so hovering never shifts the layout.',
    expectedBehavior:
      'Hover or focus a message to see Copy and Regenerate; the bar is absent while streaming.',
    controls: [
      {
        name: 'visibility',
        label: 'Visibility',
        type: 'select',
        default: 'hover',
        options: [
          { value: 'hover', label: 'hover' },
          { value: 'always', label: 'always' },
        ],
      },
    ],
    render(target, values) {
      void values;
      makeChat(target, { 'actions-visibility': String(values.visibility) }, [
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
      ]);
    },
  },
  (frame) => chatSource(frame, [['actions-visibility', 'hover']]),
);
