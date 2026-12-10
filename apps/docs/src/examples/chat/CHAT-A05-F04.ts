import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A05-F04',
    title: 'Insert text and draft',
    description:
      'insertText(text) inserts at the caret of the composer; draft-key keeps the draft in sessionStorage.',
    expectedBehavior: 'The button inserts text into the composer.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const chat = makeChat(target, {}, []);
      const composer = target.ownerDocument.createElement('war-chat-composer');
      composer.slot = 'composer';
      composer.setAttribute('draft-key', 'demo');
      chat.append(composer);
      const b = target.ownerDocument.createElement('button');
      b.textContent = 'Insert @mention';
      b.addEventListener('click', () => chat.insertText('@mention '));
      target.append(b);
    },
  },
  (frame) => chatSource(frame, []),
);
