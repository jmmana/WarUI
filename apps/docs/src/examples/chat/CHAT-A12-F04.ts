import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A12-F04',
    title: 'Density and content width',
    description:
      'density (compact, comfortable, spacious) sets gap and padding; --war-chat-content-max-width centres a readable column.',
    expectedBehavior: 'Density changes spacing.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const chat = makeChat(target, { density: 'compact' }, [...sample]);
      chat.style.setProperty('--war-chat-content-max-width', '40rem');
    },
  },
  (frame) => chatSource(frame, [['density', 'compact']]),
);
