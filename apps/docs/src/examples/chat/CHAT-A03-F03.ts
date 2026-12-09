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
    featureId: 'CHAT-A03-F03',
    title: 'Typed chunk protocol',
    description:
      'Chunks can carry text, reasoning, tool calls and results, sources, files, activity, errors and finish.',
    expectedBehavior:
      'The message gains a reasoning block, a tool chip, text and a source in order.',
    controls: [],
    render(target, values) {
      const chat = makeChat(target);
      button(target, 'Replay chunks', async () => {
        async function* chunks() {
          yield { type: 'reasoning-delta', text: 'Need to look this up. ' };
          yield { type: 'reasoning-end' };
          yield { type: 'tool-call', id: 't', name: 'search' };
          yield { type: 'tool-result', id: 't', output: 'ok' };
          yield { type: 'text-delta', text: 'Found it.' };
          yield {
            type: 'source',
            url: 'https://example.com',
            title: 'example.com',
          };
          yield { type: 'finish' };
        }
        await chat.streamFrom(chunks());
      });
    },
  },
  (frame) => chatSource(frame, [], ''),
);
