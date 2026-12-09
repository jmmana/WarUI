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
    featureId: 'CHAT-A10-F02',
    title: 'Starter prompts',
    description:
      'Starter cards fill the welcome. Each has a label, description and the prompt that is actually sent or filled. The event is cancelable.',
    expectedBehavior:
      'Selecting a card sends the prompt or fills the composer; cards appear with a short stagger unless motion is reduced.',
    controls: [
      {
        name: 'behavior',
        label: 'Behavior',
        type: 'select',
        default: 'send',
        options: [
          { value: 'send', label: 'send' },
          { value: 'fill', label: 'fill' },
        ],
      },
    ],
    render(target, values) {
      void values;
      const out = status(target, 'Pick a starter.');
      const chat = makeChat(
        target,
        { 'starter-behavior': String(values.behavior) },
        [],
        {
          starters: [
            {
              label: 'Summarize',
              description: 'Shorten a text',
              prompt: 'Please summarize the following text.',
            },
            {
              label: 'Explain',
              description: 'Make it simple',
              prompt: 'Explain this as if I were new to it.',
            },
            {
              label: 'Brainstorm',
              description: 'Ten ideas',
              prompt: 'Give me ten ideas for a small project.',
            },
          ],
        },
      );
      chat.addEventListener(
        'war-chat-suggestion-select',
        (e) =>
          (out.textContent = `Selected: ${(e as CustomEvent<{ text: string }>).detail.text}`),
      );
    },
  },
  (frame) => chatSource(frame, [['starter-behavior', 'send']]),
);
