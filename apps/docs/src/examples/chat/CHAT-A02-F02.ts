import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A02-F02',
    title: 'Indicator variants',
    description:
      'The waiting indicator can be dots, pulse, wave, bars or ring. The indicator slot replaces it.',
    expectedBehavior: 'The pending message shows the chosen variant.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, { indicator: 'ring' }, [
        { id: 'p', role: 'assistant', status: 'pending', parts: [] },
      ]);
    },
  },
  (frame) => chatSource(frame, [['indicator', 'ring']]),
);
