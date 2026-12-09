import {
  answerWithSources,
  button,
  chatExample,
  chatSource,
  fakeStream,
  longChat,
  makeChat,
  motionControl,
  sample,
  status,
} from '../../lib/chat-example.js';

void [
  answerWithSources,
  button,
  fakeStream,
  longChat,
  motionControl,
  sample,
  status,
];

export default chatExample(
  {
    featureId: 'CHAT-A11-F03',
    title: 'Status announcements',
    description:
      'Thinking, tool start and end, sent and stopped are polite; errors are assertive. Repeats within two seconds collapse and long waits say Still working.',
    expectedBehavior:
      'Each status change is spoken once; switching an event off silences it.',
    controls: [],
    render(target, values) {
      void values;
      const chat = makeChat(target, { 'still-working-ms': '5000' });
      button(target, 'Start a run', () => {
        const id = chat.beginMessage();
        setTimeout(
          () =>
            chat.appendChunk(id, {
              type: 'tool-call',
              id: 't',
              name: 'search',
            }),
          800,
        );
        setTimeout(
          () =>
            chat.appendChunk(id, {
              type: 'tool-result',
              id: 't',
              output: 'ok',
            }),
          1800,
        );
        setTimeout(() => chat.appendDelta(id, 'Done.'), 2400);
        setTimeout(() => chat.endMessage(id), 2800);
      });
    },
  },
  (frame) => chatSource(frame, [['still-working-ms', '15000']]),
);
