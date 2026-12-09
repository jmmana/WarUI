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
    featureId: 'CHAT-A12-F06',
    title: 'Responsive layout and mobile keyboard',
    description:
      'Breakpoints depend on the chat width through container queries, safe-area insets apply in fullscreen and the layout follows the visual viewport when the mobile keyboard opens.',
    expectedBehavior:
      'Narrow the container and the layout compacts; fullscreen respects the notch.',
    controls: [
      {
        name: 'narrow',
        label: 'Narrow container',
        type: 'checkbox',
        default: true,
      },
      {
        name: 'fullscreen',
        label: 'Fullscreen',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, values) {
      void values;
      target.dataset.narrow = String(values.narrow);
      const chat = makeChat(
        target,
        { fullscreen: values.fullscreen ? '' : false },
        [...sample],
      );
      chat.style.maxInlineSize = values.narrow ? '20rem' : '100%';
    },
  },
  (frame) => chatSource(frame, [['fullscreen', true]]),
);
