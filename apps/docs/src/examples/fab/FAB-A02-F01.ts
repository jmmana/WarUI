import {
  choice,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F01',
    title: 'Speed dial open and close',
    description:
      'Actions expand from the FAB on click, hover or focus. Choosing an action, Escape, the page outside or moving focus away closes the dial. open and aria-expanded expose the state.',
    expectedBehavior:
      'Click the FAB to toggle the dial; with hover or focus the dial also opens on pointer or keyboard focus and closes again.',
    controls: [
      choice('trigger', 'Trigger', 'click', [
        'click',
        'hover',
        'focus',
        'hover focus',
      ]),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['trigger', String(values.trigger)],
        ['open', true],
      ];
      mountDial(target, attributes);
    },
  },
  (frame) => dialSource(frame, [['trigger', 'hover focus']]),
);
