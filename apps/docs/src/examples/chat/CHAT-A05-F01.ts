import {
  composerExample,
  composerSource,
  makeComposer,
  status,
} from '../../lib/chat-example.js';

void status;

export default composerExample(
  {
    featureId: 'CHAT-A05-F01',
    title: 'Auto-growing input',
    description:
      'The composer wraps war-text-area: it grows with its content between min-rows and max-rows, then scrolls.',
    expectedBehavior:
      'Typing or pasting several lines grows the input up to the maximum rows.',
    controls: [],
    render(target, values) {
      void values;
      makeComposer(target, {
        'min-rows': '1',
        'max-rows': '5',
        placeholder: 'Write a message',
      });
    },
  },
  (frame) =>
    composerSource(frame, [
      ['min-rows', '1'],
      ['max-rows', '5'],
    ]),
);
