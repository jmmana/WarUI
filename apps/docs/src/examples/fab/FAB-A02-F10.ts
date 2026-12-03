import {
  check,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F10',
    title: 'Close on action and keep open',
    description:
      'close-on-select decides whether the dial closes after an action. Each action can override it with closeOnSelect, and cancelling war-action keeps the dial open for async work.',
    expectedBehavior:
      'With the switch on, choosing an action closes the dial; with it off the dial stays open.',
    controls: [check('close-on-select', 'Close on select', true)],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['close-on-select', String(values['close-on-select'])],
        ['open', true],
      ];
      mountDial(target, attributes);
    },
  },
  (frame) => dialSource(frame, [['close-on-select', 'false']]),
);
