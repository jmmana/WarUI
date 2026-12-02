import {
  choice,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F03',
    title: 'Action labels',
    description:
      'show-labels shows each action label beside its button, always or only on hover or focus. Labels are the data you pass, so they can be translated, and the button name always stays available.',
    expectedBehavior:
      'Labels appear next to the actions, only for the hovered action in hover mode, or not at all in none mode.',
    controls: [
      choice('show-labels', 'Labels', 'always', ['always', 'hover', 'none']),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['show-labels', String(values['show-labels'])],
        ['open', true],
      ];
      mountDial(target, attributes);
    },
  },
  (frame) => dialSource(frame, [['show-labels', 'hover']]),
);
