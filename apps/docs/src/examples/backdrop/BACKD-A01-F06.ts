import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

const layers = [
  'base',
  'dropdown',
  'sticky',
  'overlay',
  'modal',
  'popover',
  'toast',
  'tooltip',
];

export default backdropExample(
  {
    featureId: 'BACKD-A01-F06',
    title: 'Z-index and stacking order',
    description:
      'Place the backdrop on a named layer (read from --war-z-<layer>) or give an explicit z-index. The badge sits on the popover layer.',
    expectedBehavior:
      'On layers below popover the badge stays above the dim; on popover or higher the backdrop covers it.',
    controls: [choice('layer', 'Layer', 'modal', layers)],
    render(target, { layer }) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['layer', String(layer)],
      ]);
      const badge = target.ownerDocument.createElement('strong');
      badge.textContent = 'Badge (popover layer)';
      badge.style.cssText =
        'position:relative;z-index:var(--war-z-popover, 1400);display:inline-block;padding:0.25rem;background:Canvas;color:CanvasText';
      demo.stage.append(badge);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['layer', 'modal'],
    ]),
);
