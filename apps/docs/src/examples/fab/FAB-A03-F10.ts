import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F10',
    title: 'Z-index and layering',
    description:
      'A positioned FAB uses the --war-z-fab layer token (900) so it sits above content and below modals. z-index overrides it for one FAB.',
    expectedBehavior:
      'With the default layer the FAB stays under the overlay; raising z-index above 1000 puts it in front.',
    controls: [
      {
        name: 'z-index',
        label: 'z-index',
        type: 'number',
        default: 900,
        min: 0,
        max: 2000,
      },
    ],
    render(target, values) {
      mountStage(
        target,
        [
          ['position', 'bottom-end'],
          ['z-index', String(values['z-index'])],
        ],
        {
          extra(stage) {
            const overlay = target.ownerDocument.createElement('div');
            overlay.textContent = 'Modal layer (1000)';
            overlay.style.cssText =
              'position:absolute;inset-inline-end:0;inset-block-end:0;inline-size:60%;block-size:55%;z-index:1000;padding:12px;background:color-mix(in srgb, currentColor 18%, transparent);';
            stage.append(overlay);
          },
        },
      );
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['z-index', '1200'],
    ]),
);
