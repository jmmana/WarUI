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
    featureId: 'CHAT-A02-F03',
    title: 'Thinking state with label and elapsed time',
    description:
      'While waiting the message shows "Thinking" and an elapsed-seconds counter that is hidden from assistive technology.',
    expectedBehavior:
      'The counter starts after one second and stops when text arrives.',
    controls: [],
    render(target, values) {
      const chat = makeChat(target, { waiting: 'thinking' }, [sample[0]]);
      const id = chat.beginMessage();
      button(target, 'Answer now', () => {
        chat.appendDelta(id, 'Here is the answer.');
        chat.endMessage(id);
      });
    },
  },
  (frame) => chatSource(frame, [['waiting', 'thinking']], ''),
);
