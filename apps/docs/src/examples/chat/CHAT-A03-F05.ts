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
    featureId: 'CHAT-A03-F05',
    title: 'Stop generation',
    description:
      'stop() aborts the source and keeps the partial text; the message becomes stopped. war-chat-stop is cancelable.',
    expectedBehavior:
      'Pressing Stop ends the stream and the partial text stays with a stopped notice.',
    controls: [],
    render(target, values) {
      const chat = makeChat(target);
      button(
        target,
        'Start',
        () => void chat.streamFrom(fakeStream(undefined, 120)),
      );
      button(target, 'Stop', () => chat.stop());
    },
  },
  (frame) => chatSource(frame, [], ''),
);
