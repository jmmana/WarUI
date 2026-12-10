import {
  button,
  chatExample,
  chatSource,
  fakeStream,
  makeChat,
  motionControl,
  sample,
  status,
} from '../../lib/chat-example.js';

void [button, fakeStream, motionControl, sample, status];

export default chatExample(
  {
    featureId: 'CHAT-A02-F05',
    title: 'Message enter animation',
    description:
      'New messages arrive with a fade, slide or scale preset. Only transform and opacity animate and history does not animate.',
    expectedBehavior:
      'Added messages animate once; with reduced motion only a short fade remains.',
    controls: [
      {
        name: 'enter',
        label: 'Preset',
        type: 'select',
        default: 'slide',
        options: [
          { value: 'fade', label: 'fade' },
          { value: 'slide', label: 'slide' },
          { value: 'scale', label: 'scale' },
          { value: 'none', label: 'none' },
        ],
      },
      motionControl,
    ],
    render(target, values) {
      const chat = makeChat(
        target,
        { enter: String(values.enter), motion: String(values.motion) },
        [...sample],
      );
      let n = 0;
      button(target, 'Add message', () => {
        chat.messages = [
          ...chat.messages,
          {
            id: `n${++n}`,
            role: 'assistant',
            status: 'complete',
            parts: [{ type: 'text', text: `New message ${n}` }],
          },
        ];
      });
    },
  },
  (frame) => chatSource(frame, [['enter', 'slide']], ''),
);
