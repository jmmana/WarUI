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
    featureId: 'CHAT-A11-F07',
    title: 'Reduced motion audit',
    description:
      'One motion switch controls every effect. Under reduced motion only short opacity fades remain and indefinite animations stop after four seconds.',
    expectedBehavior:
      'Switching motion to reduced or none removes bounce, slide and reveal effects.',
    controls: [motionControl],
    render(target, values) {
      void values;
      const chat = makeChat(target, { motion: String(values.motion) }, [
        ...sample,
      ]);
      button(
        target,
        'Add and stream',
        () => void chat.streamFrom(fakeStream()),
      );
    },
  },
  (frame) => chatSource(frame, [['motion', 'auto']]),
);
