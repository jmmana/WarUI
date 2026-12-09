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
    featureId: 'CHAT-A11-F01',
    title: 'Log and article semantics',
    description:
      'The list is a named log and every message is an article named by author and time. Role is never conveyed by position or colour alone.',
    expectedBehavior:
      'A screen reader announces "Conversation, log" and each message with its author.',
    controls: [],
    render(target, values) {
      void values;
      makeChat(target, { label: 'Support conversation' }, [
        { ...sample[0], createdAt: Date.now() },
        { ...sample[1], createdAt: Date.now() },
      ]);
    },
  },
  (frame) => chatSource(frame, [['label', 'Support conversation']]),
);
