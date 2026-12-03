import {
  check,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F05',
    title: 'Backdrop while open',
    description:
      'backdrop dims the page while the dial is open; clicking it closes the dial. The colour comes from the --war-fab-backdrop token.',
    expectedBehavior:
      'With the backdrop on, opening dims the page and clicking the dimmed area closes the dial.',
    controls: [check('backdrop', 'Backdrop', true)],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ...(values.backdrop ? ([['backdrop', true]] as [string, true][]) : []),
      ];
      mountDial(target, attributes);
    },
  },
  (frame) => dialSource(frame, [['backdrop', true]]),
);
