import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A05-F07',
    title: 'Composer slots',
    description:
      'start, end, toolbar and above slots place controls around the input.',
    expectedBehavior: 'Custom controls surround the input.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const composer = target.ownerDocument.createElement('war-chat-composer');
      for (const [slot, text] of [
        ['above', 'Above'],
        ['start', '+'],
        ['end', 'Mic'],
      ]) {
        const s = target.ownerDocument.createElement('span');
        s.slot = slot;
        s.textContent = text;
        composer.append(s);
      }
      target.append(composer);
    },
  },
  (frame) => chatSource(frame, []),
);
