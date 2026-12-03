import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F05',
    title: 'Avoid footers and bottom bars',
    description:
      'avoid lifts a bottom FAB above footers, snackbars and bottom navigation. auto matches footer, contentinfo and [data-war-avoid]; any selector list works, and it updates when elements appear or resize.',
    expectedBehavior:
      'With avoid on, the FAB sits above the bottom bar; turning it off lets it overlap the bar.',
    controls: [check('avoid', 'Avoid the bottom bar', true)],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['position', 'bottom-end'],
      ];
      if (values.avoid) attributes.push(['avoid', 'auto']);
      mountStage(target, attributes, {
        extra(stage) {
          const bar = target.ownerDocument.createElement('footer');
          bar.textContent = 'Bottom bar';
          bar.style.cssText =
            'position:absolute;inset-inline:0;inset-block-end:0;padding:12px;background:color-mix(in srgb, currentColor 12%, transparent);';
          stage.append(bar);
        },
      });
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['avoid', 'auto'],
    ]),
);
