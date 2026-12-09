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
    featureId: 'CHAT-A01-F04',
    title: 'Role layouts: bubble, flat and mixed',
    description:
      'Three layouts: bubbles for everyone, flat rows, or mixed (user bubble, flat answer).',
    expectedBehavior:
      'Switching the layout restyles every message without rebuilding the list.',
    controls: [
      {
        name: 'layout',
        label: 'Layout',
        type: 'select',
        default: 'mixed',
        options: [
          { value: 'bubble', label: 'bubble' },
          { value: 'flat', label: 'flat' },
          { value: 'mixed', label: 'mixed' },
        ],
      },
    ],
    render(target, values) {
      makeChat(target, { layout: String(values.layout) }, [...sample]);
    },
  },
  (frame) => chatSource(frame, [['layout', 'mixed']], ''),
);
