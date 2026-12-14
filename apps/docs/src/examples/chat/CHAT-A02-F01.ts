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
    featureId: 'CHAT-A02-F01',
    title: 'Typing indicator: three dots',
    description:
      'A pending assistant message shows an animated three-dot indicator that is announced as a status and respects the motion switch.',
    expectedBehavior:
      'Dots bounce; with reduced or none they pulse softly or stay still.',
    controls: [
      {
        name: 'motion',
        label: 'Motion',
        type: 'select',
        default: 'auto',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'full', label: 'full' },
          { value: 'reduced', label: 'reduced' },
          { value: 'none', label: 'none' },
        ],
      },
    ],
    render(target, values) {
      const chat = makeChat(target, { motion: String(values.motion) }, [
        sample[0],
      ]);
      chat.beginMessage();
    },
  },
  (frame) => chatSource(frame, [['motion', 'auto']], ''),
);
