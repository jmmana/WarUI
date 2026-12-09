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
    featureId: 'CHAT-A08-F01',
    title: 'Inline citation markers',
    description:
      'Markers like [1] in the answer become numbered pills linked to their source. Adjacent markers group into one pill with a card that opens on hover and focus.',
    expectedBehavior:
      'Pills link to sources; [1][2][3] shows as 1 +2 with a card; [9] without a source stays text.',
    controls: [
      {
        name: 'style',
        label: 'Style',
        type: 'select',
        default: 'number',
        options: [
          { value: 'number', label: 'number' },
          { value: 'domain', label: 'domain' },
        ],
      },
    ],
    render(target, values) {
      void values;
      makeChat(target, { 'citation-style': String(values.style) }, [
        {
          ...answerWithSources,
          parts: [
            {
              type: 'text',
              text: 'Components are widely supported [1]. Styles stay isolated [1][2][3]. Unknown marker [9].',
            },
            ...answerWithSources.parts.slice(1),
          ],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, [['citation-style', 'number']]),
);
