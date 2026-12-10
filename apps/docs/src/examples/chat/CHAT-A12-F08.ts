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
    featureId: 'CHAT-A12-F08',
    title: 'Localized strings',
    description:
      'English and Spanish ship with the component. The locale and per-instance strings overrides change every built-in label; registerChatTranslation adds more languages.',
    expectedBehavior:
      'Switching to Spanish translates the welcome, actions and status text.',
    controls: [
      {
        name: 'locale',
        label: 'Locale',
        type: 'select',
        default: 'es',
        options: [
          { value: 'en', label: 'en' },
          { value: 'es', label: 'es' },
        ],
      },
      {
        name: 'custom',
        label: 'Override "copy"',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(
        target,
        { locale: String(values.locale) },
        [...sample],
        {
          strings: values.custom ? { copy: 'Duplicate' } : {},
          starters: [{ label: 'A', prompt: 'p' }],
        },
      );
      void chat;
    },
  },
  (frame) => chatSource(frame, [['locale', 'es']]),
);
