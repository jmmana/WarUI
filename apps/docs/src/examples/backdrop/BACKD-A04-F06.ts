import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F06',
    title: 'Inert page behind',
    description:
      'inert-page marks the rest of the page inert while shown and restores it; inert-scope narrows it to a selector.',
    expectedBehavior:
      'Controls outside the layer cannot be reached while it is open.',
    controls: [check('inert', 'Inert page', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ...(v.inert
          ? ([
              ['inert-page', true],
              ['inert-scope', '[data-docs-page]'],
            ] as const)
          : []),
      ]);
      demo.stage.setAttribute('data-docs-page', '');
    },
  },
  (frame) => backdropSource(frame, '', [['inert-page', true]]),
);
