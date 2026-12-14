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
    featureId: 'CHAT-A10-F01',
    title: 'Welcome and empty state',
    description:
      'An empty conversation shows a welcome with a title and description. The empty slot replaces it, and it never shows while the history loads.',
    expectedBehavior:
      'The welcome shows when empty; loading hides it; adding a message removes it.',
    controls: [
      {
        name: 'layout',
        label: 'Layout',
        type: 'select',
        default: 'center',
        options: [
          { value: 'center', label: 'center' },
          { value: 'top', label: 'top' },
        ],
      },
      { name: 'loading', label: 'Loading', type: 'checkbox', default: false },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(target, {
        'welcome-title': 'Hello there',
        'empty-layout': String(values.layout),
        loading: values.loading ? '' : false,
      });
      button(
        target,
        'Add message',
        () =>
          (chat.messages = [
            ...chat.messages,
            {
              id: `m${chat.messages.length}`,
              role: 'user',
              status: 'complete',
              parts: [{ type: 'text', text: 'Hi' }],
            },
          ]),
      );
      button(target, 'Clear', () => (chat.messages = []));
    },
  },
  (frame) => chatSource(frame, [['welcome-title', 'Hello there']]),
);
