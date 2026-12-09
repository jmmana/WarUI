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
    featureId: 'CHAT-A09-F01',
    title: 'Stick to bottom while streaming',
    description:
      'The list follows new content while you are at the bottom and stops following the moment you scroll up. Growth is followed instantly, even when blocks resize.',
    expectedBehavior:
      'Streaming keeps the latest text in view; scrolling up stops it until you come back.',
    controls: [
      { name: 'follow', label: 'Follow', type: 'checkbox', default: true },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(
        target,
        { 'auto-scroll': values.follow ? '' : 'false' },
        longChat,
      );
      if (!values.follow) chat.removeAttribute('auto-scroll');
      button(
        target,
        'Stream long answer',
        () =>
          void chat.streamFrom(
            fakeStream(
              'This long streamed answer keeps growing so you can watch the list follow it down. '.repeat(
                6,
              ),
              40,
            ),
          ),
      );
    },
  },
  (frame) => chatSource(frame, [['auto-scroll', true]]),
);
