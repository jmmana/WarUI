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
    featureId: 'CHAT-A07-F01',
    title: 'Reasoning collapsible',
    description:
      'Reasoning parts show in a collapsible block that is open while the model thinks and closes when the answer starts. A manual toggle wins.',
    expectedBehavior:
      'The block opens while streaming, closes when finished; clicking it keeps your choice.',
    controls: [
      {
        name: 'mode',
        label: 'Default',
        type: 'select',
        default: 'auto',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'open', label: 'open' },
          { value: 'closed', label: 'closed' },
        ],
      },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(target, {
        'reasoning-default': String(values.mode),
      });
      button(target, 'Run', async () => {
        async function* run() {
          yield {
            type: 'reasoning-delta',
            text: 'First I compare the options. ',
          };
          await new Promise((r) => setTimeout(r, 600));
          yield {
            type: 'reasoning-delta',
            text: 'Then I pick the simplest one.',
          };
          await new Promise((r) => setTimeout(r, 600));
          yield { type: 'reasoning-end' };
          yield {
            type: 'text-delta',
            text: 'The simplest option is the best one.',
          };
        }
        await chat.streamFrom(run());
      });
    },
  },
  (frame) => chatSource(frame, [['reasoning-default', 'auto']]),
);
