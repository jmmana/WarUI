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
    featureId: 'CHAT-A12-F02',
    title: 'Light and dark themes',
    description:
      'The theme attribute follows the WarUI theme; both themes cover every part and changing it at runtime keeps scroll and animations.',
    expectedBehavior:
      'Switching the theme restyles the chat without resetting the list.',
    controls: [
      {
        name: 'theme',
        label: 'Theme',
        type: 'select',
        default: 'auto',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'light', label: 'light' },
          { value: 'dark', label: 'dark' },
          { value: 'high-contrast', label: 'high-contrast' },
        ],
      },
    ],
    render(target, values) {
      void values;
      makeChat(target, { theme: String(values.theme) }, [
        ...sample,
        answerWithSources,
      ]);
    },
  },
  (frame) => chatSource(frame, [['theme', 'dark']]),
);
