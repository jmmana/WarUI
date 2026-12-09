import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A10-F05',
    title: 'Header, footer and disclaimer',
    description:
      'heading and disclaimer, or the header and footer slots, frame the conversation. label alone names the log.',
    expectedBehavior: 'Heading and disclaimer frame the chat.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(
        target,
        { heading: 'Assistant', disclaimer: 'AI can make mistakes.' },
        [...sample],
      );
    },
  },
  (frame) =>
    chatSource(frame, [
      ['heading', 'Assistant'],
      ['disclaimer', 'AI can make mistakes.'],
    ]),
);
