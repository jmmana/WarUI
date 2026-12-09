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
    featureId: 'CHAT-A03-F01',
    title: 'Delta API: begin, append, end',
    description:
      'Three methods cover any transport: beginMessage, appendDelta and endMessage.',
    expectedBehavior:
      'Text grows with each append; End finishes the message and fires war-chat-stream-end.',
    controls: [],
    render(target, values) {
      const chat = makeChat(target);
      const out = status(target);
      let id = '';
      let n = 0;
      chat.addEventListener(
        'war-chat-stream-end',
        (e) => (out.textContent = `Ended: ${(e as CustomEvent).detail.status}`),
      );
      button(target, 'Begin', () => (id = chat.beginMessage()));
      button(
        target,
        'Append word',
        () => id && chat.appendDelta(id, `word${++n} `),
      );
      button(target, 'End', () => id && chat.endMessage(id));
    },
  },
  (frame) =>
    chatSource(frame, [], 'chat.appendDelta(chat.beginMessage(), "Hello");'),
);
