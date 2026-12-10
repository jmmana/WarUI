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
    featureId: 'CHAT-A11-F02',
    title: 'Streaming announcements without flooding',
    description:
      'Streaming text is not a live region. A separate hidden region announces the answer when it completes, or per sentence at most once a second, with markers, code and URLs simplified.',
    expectedBehavior:
      'Only the finished answer (or whole sentences) is announced, never every word.',
    controls: [
      {
        name: 'mode',
        label: 'Announce',
        type: 'select',
        default: 'complete',
        options: [
          { value: 'complete', label: 'complete' },
          { value: 'sentences', label: 'sentences' },
          { value: 'off', label: 'off' },
        ],
      },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(target, { announce: String(values.mode) });
      button(
        target,
        'Stream',
        () =>
          void chat.streamFrom(
            fakeStream(
              'Streaming is announced at sentence boundaries. Code like `x` and links are simplified. It never reads every word.',
              90,
            ),
          ),
      );
    },
  },
  (frame) => chatSource(frame, [['announce', 'complete']]),
);
