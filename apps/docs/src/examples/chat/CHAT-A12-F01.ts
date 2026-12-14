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
    featureId: 'CHAT-A12-F01',
    title: 'Design tokens',
    description:
      'Every colour, radius and spacing comes from a token with a global fallback. User and assistant surfaces have separate tokens: --war-chat-user-background, --war-chat-assistant-background, --war-chat-bubble-radius, --war-chat-gap, --war-chat-padding, --war-chat-dot-size, --war-chat-enter-duration, --war-chat-reveal-duration.',
    expectedBehavior:
      'Changing a token restyles the conversation with no fork.',
    controls: [
      {
        name: 'round',
        label: 'Round bubbles',
        type: 'checkbox',
        default: true,
      },
      {
        name: 'gap',
        label: 'Gap (rem)',
        type: 'number',
        default: 1,
        min: 0,
        max: 3,
      },
    ],
    render(target, values) {
      void values;
      const chat = makeChat(target, { layout: 'bubble' }, [...sample]);
      chat.style.setProperty(
        '--war-chat-bubble-radius',
        values.round ? '1.5rem' : '0.25rem',
      );
      chat.style.setProperty('--war-chat-gap', `${Number(values.gap)}rem`);
    },
  },
  (frame) => chatSource(frame, [['layout', 'bubble']]),
);
