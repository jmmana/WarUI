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
    featureId: 'CHAT-A03-F02',
    title: 'Stream sources: AsyncIterable and ReadableStream',
    description:
      'streamFrom consumes an async iterable or a ReadableStream, with back-pressure and UTF-8 decoding, and resolves with the final message.',
    expectedBehavior:
      'Both sources render the same text and the promise resolves with the message.',
    controls: [
      {
        name: 'source',
        label: 'Source',
        type: 'select',
        default: 'generator',
        options: [
          { value: 'generator', label: 'generator' },
          { value: 'stream', label: 'stream' },
        ],
      },
    ],
    render(target, values) {
      const chat = makeChat(target);
      const out = status(target);
      button(target, 'Start', async () => {
        const encoder = new TextEncoder();
        const source =
          values.source === 'stream'
            ? new ReadableStream({
                async start(c) {
                  for await (const w of fakeStream())
                    c.enqueue(encoder.encode(w));
                  c.close();
                },
              })
            : fakeStream();
        const m = (await chat.streamFrom(source)) as { status: string };
        out.textContent = `Resolved: ${m.status}`;
      });
    },
  },
  (frame) => chatSource(frame, [], ''),
);
