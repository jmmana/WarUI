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
    featureId: 'CHAT-A03-F06',
    title: 'Error state and retry',
    description:
      'A failing source marks the message as error, shows the reason and a Retry button that fires war-chat-retry.',
    expectedBehavior:
      'Retry restarts the scripted stream; the first attempt fails half way.',
    controls: [],
    render(target, values) {
      const chat = makeChat(target);
      let attempt = 0;
      const run = () => {
        attempt++;
        async function* flaky() {
          yield 'Working on it ';
          await new Promise((r) => setTimeout(r, 200));
          if (attempt === 1) throw new Error('Connection lost');
          yield 'and done.';
        }
        chat.streamFrom(flaky()).catch(() => undefined);
      };
      chat.addEventListener('war-chat-retry', () => {
        chat.messages = [];
        run();
      });
      button(target, 'Start', run);
    },
  },
  (frame) => chatSource(frame, [], ''),
);
