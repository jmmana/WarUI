import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A02-F09',
    title: 'Skeleton waiting',
    description:
      'waiting=skeleton shows a skeleton block instead of the dots while the first token is awaited. indicator-delay hides the indicator for short waits.',
    expectedBehavior: 'A skeleton shows while pending.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, { waiting: 'skeleton' }, [
        { id: 'p', role: 'assistant', status: 'pending', parts: [] },
      ]);
    },
  },
  (frame) => chatSource(frame, [['waiting', 'skeleton']]),
);
