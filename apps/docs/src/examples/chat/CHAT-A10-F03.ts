import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A10-F03',
    title: 'Suggestion chips',
    description:
      'suggestions renders chips above the composer; suggestion-behavior is fill (default) or send.',
    expectedBehavior: 'A chip fills the composer.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const chat = makeChat(target, {}, [], {
        suggestions: [
          { label: 'Summarize', prompt: 'Summarize this' },
          { label: 'Translate', prompt: 'Translate this' },
        ],
      });
      const composer = target.ownerDocument.createElement('war-chat-composer');
      composer.slot = 'composer';
      chat.append(composer);
    },
  },
  (frame) => chatSource(frame, []),
);
