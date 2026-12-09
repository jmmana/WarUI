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
    featureId: 'CHAT-A02-F06',
    title: 'Token reveal effect',
    description:
      'Streamed text appears with a fade or blur per chunk, or letter by letter. Chunks already shown never re-animate.',
    expectedBehavior: 'Each new chunk fades in; none shows text instantly.',
    controls: [
      {
        name: 'reveal',
        label: 'Reveal',
        type: 'select',
        default: 'fade',
        options: [
          { value: 'none', label: 'none' },
          { value: 'fade', label: 'fade' },
          { value: 'blur', label: 'blur' },
          { value: 'typewriter', label: 'typewriter' },
        ],
      },
      motionControl,
    ],
    render(target, values) {
      const chat = makeChat(target, {
        reveal: String(values.reveal),
        markdown: 'none',
        motion: String(values.motion),
      });
      button(target, 'Stream', () => void chat.streamFrom(fakeStream()));
    },
  },
  (frame) => chatSource(frame, [['reveal', 'fade']], ''),
);
