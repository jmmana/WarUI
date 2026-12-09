import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A05-F11',
    title: 'Disabled, read-only and hidden composer',
    description:
      'disabled with disabled-reason explains why input is blocked; readonly on war-chat hides the composer and regenerate; hide-composer removes it.',
    expectedBehavior: 'A read-only chat shows no composer.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const chat = makeChat(target, { readonly: true }, [...sample]);
      const composer = target.ownerDocument.createElement('war-chat-composer');
      composer.slot = 'composer';
      chat.append(composer);
    },
  },
  (frame) => chatSource(frame, [['readonly', true]]),
);
