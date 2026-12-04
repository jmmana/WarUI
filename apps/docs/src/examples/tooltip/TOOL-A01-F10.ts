import {
  choice,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F10',
    title: 'Anchor a tooltip programmatically',
    description:
      'Use a selector, an element or coordinates to position a tooltip.',
    expectedBehavior:
      'The tooltip follows the remote button when it moves. Missing targets leave it closed.',
    controls: [
      choice('target', 'Anchor', 'Selector', [
        'Selector',
        'Element',
        'Coordinates',
        'Missing',
      ]),
    ],
    render(target, { target: mode }) {
      const { stage, button, tip } = demo(target);
      const remote = button('Remote target');
      remote.id = 'tooltip-remote-target';
      remote.style.transition = 'transform .3s';
      stage.append(remote);
      const rect = stage.getBoundingClientRect();
      tip(null, {
        trigger: 'manual',
        content: 'This hint comes from a separate component',
        open: true,
        target:
          mode === 'Selector'
            ? '#tooltip-remote-target'
            : mode === 'Element'
              ? remote
              : mode === 'Missing'
                ? '#missing-tooltip-target'
                : null,
        anchor:
          mode === 'Coordinates'
            ? { x: rect.left + 160, y: rect.top + 65 }
            : null,
      });
      let moved = false;
      stage.append(
        button('Move target', () => {
          moved = !moved;
          remote.style.transform = moved ? 'translateY(24px)' : '';
        }),
      );
    },
  },
  (frame) =>
    [
      '<button id="tooltip-remote-target">Remote target</button>',
      tooltipSource(frame, '', [
        ['target', '#tooltip-remote-target'],
        ['open', true],
        ['content', 'This hint comes from a separate component'],
      ]),
    ].join('\n'),
);
