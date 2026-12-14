import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A11-F04',
    title: 'Keyboard navigation between messages',
    description:
      'From the log, ArrowUp/ArrowDown move focus between messages, Home/End jump, Escape returns to the composer; focusMessage(index) does it from code.',
    expectedBehavior: 'Arrow keys move focus.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, {}, [...sample]);
    },
  },
  (frame) => chatSource(frame, []),
);
