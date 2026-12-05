import {
  attrs,
  card,
  check,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F07',
    title: 'Custom indicator slot',
    description:
      'Projects a custom brand SVG or emblem into `slot="indicator"` with `spin-custom-slot` toggling between rotation (`true`) and gentle pulsing (`false`).',
    expectedBehavior:
      'The projected SVG clamps cleanly to `--war-spinner-size`, rotates or pulses according to `spin-custom-slot`, and respects reduced motion.',
    controls: [
      check('spinCustomSlot', 'Spin custom slot', true),
      choice('size', 'Size', 'lg', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('slot', 'indicator');
      svg.setAttribute('viewBox', '0 0 32 32');
      svg.setAttribute('fill', 'none');

      const ring = doc.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      ring.setAttribute('points', '16,3 29,16 16,29 3,16');
      ring.setAttribute('stroke', 'currentColor');
      ring.setAttribute('stroke-width', '3');

      const core = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
      core.setAttribute('cx', '16');
      core.setAttribute('cy', '16');
      core.setAttribute('r', '4');
      core.setAttribute('fill', 'currentColor');

      svg.append(ring, core);

      const el = spinner(doc, [
        ['label', 'Authenticating brand token'],
        ['label-placement', 'bottom'],
        ['spin-custom-slot', values.spinCustomSlot === true ? 'true' : 'false'],
        ...attrs(values, { size: 'size' }),
      ]);
      el.append(svg);

      target.append(card(doc, el));
    },
  },
  (frame) =>
    spinnerSource(
      frame,
      '<svg slot="indicator" viewBox="0 0 32 32" fill="none"><polygon points="16,3 29,16 16,29 3,16" stroke="currentColor" stroke-width="3" /></svg>',
      [
        ['spin-custom-slot', 'true'],
        ['size', 'lg'],
        ['label', 'Authenticating brand token'],
        ['label-placement', 'bottom'],
      ],
    ),
);
