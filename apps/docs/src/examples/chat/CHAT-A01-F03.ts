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
    featureId: 'CHAT-A01-F03',
    title: 'Message status lifecycle',
    description:
      'Status moves pending, streaming, then complete, stopped or error, and drives the indicator, notices and announcements.',
    expectedBehavior:
      'Each message shows the visuals of its status; busy messages are aria-busy.',
    controls: [
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        default: 'streaming',
        options: [
          { value: 'pending', label: 'pending' },
          { value: 'streaming', label: 'streaming' },
          { value: 'complete', label: 'complete' },
          { value: 'stopped', label: 'stopped' },
          { value: 'error', label: 'error' },
        ],
      },
    ],
    render(target, values) {
      makeChat(target, {}, [
        {
          id: 's1',
          role: 'assistant',
          status: String(values.status),
          error: 'The model is unavailable.',
          parts:
            values.status === 'pending'
              ? []
              : [{ type: 'text', text: 'Partial answer' }],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, [], ''),
);
