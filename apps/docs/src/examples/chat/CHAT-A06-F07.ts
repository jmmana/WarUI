import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A06-F07',
    title: 'Custom actions and menu',
    description:
      'customActions adds buttons (placement bar) or menu items (placement menu) to the action bar. war-chat-action carries the actionId.',
    expectedBehavior: 'Clicking an action fires war-chat-action.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, {}, [...sample], {
        customActions: [
          { id: 'pin', label: 'Pin' },
          { id: 'report', label: 'Report', placement: 'menu' },
        ],
      });
    },
  },
  (frame) => chatSource(frame, []),
);
