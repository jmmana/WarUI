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
    featureId: 'CHAT-A09-F02',
    title: 'Scroll-to-bottom button with new-content badge',
    description:
      'A button appears when you are away from the bottom. It counts messages added since you left, shows a dot for streaming growth, and scrolls smoothly (instantly under reduced motion).',
    expectedBehavior:
      'Scroll up, add messages and press the button to return and resume following.',
    controls: [motionControl],
    render(target, values) {
      void values;
      const chat = makeChat(
        target,
        { motion: String(values.motion) },
        longChat,
      );
      let n = 0;
      button(target, 'Add message', () => {
        chat.messages = [
          ...chat.messages,
          {
            id: `n${++n}`,
            role: 'assistant',
            status: 'complete',
            parts: [{ type: 'text', text: `New message ${n}` }],
          },
        ];
      });
    },
  },
  (frame) => chatSource(frame, [['motion', 'auto']]),
);
