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
    featureId: 'CHAT-A03-F04',
    title: 'Frame-batched rendering',
    description:
      'Deltas are coalesced per animation frame: a burst of appends renders once.',
    expectedBehavior:
      'Ten thousand appends finish instantly and the counter shows one render per frame.',
    controls: [],
    render(target, values) {
      const chat = makeChat(target);
      const out = status(target);
      button(target, 'Append 10,000 deltas', () => {
        const id = chat.beginMessage();
        for (let i = 0; i < 10_000; i++) chat.appendDelta(id, 'x');
        chat.endMessage(id);
        out.textContent = 'Appended 10,000 deltas in one frame.';
      });
    },
  },
  (frame) => chatSource(frame, [], ''),
);
