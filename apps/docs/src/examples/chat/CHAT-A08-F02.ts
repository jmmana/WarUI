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
    featureId: 'CHAT-A08-F02',
    title: 'Sources list',
    description:
      'Sources are de-duplicated by URL and numbered in first-citation order. Favicons load only from a function the host supplies, so nothing is requested by default.',
    expectedBehavior:
      'The list shows numbered sources with a generic icon and no network request.',
    controls: [
      {
        name: 'layout',
        label: 'Layout',
        type: 'select',
        default: 'list',
        options: [
          { value: 'collapsed', label: 'collapsed' },
          { value: 'list', label: 'list' },
          { value: 'cards', label: 'cards' },
        ],
      },
    ],
    render(target, values) {
      void values;
      makeChat(target, { 'sources-layout': String(values.layout) }, [
        answerWithSources,
      ]);
    },
  },
  (frame) => chatSource(frame, [['sources-layout', 'list']]),
);
