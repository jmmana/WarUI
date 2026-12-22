import { animateBeam } from '@warlockcode/warui-core/motion';
import {
  forced,
  motionExample,
  motionSources,
} from '../../lib/motion-example.js';
import { check } from '../../lib/element-example.js';

const SVG = 'http://www.w3.org/2000/svg';
const PATH = 'M20 90 C 120 0, 220 120, 320 30';

/** An SVG element with its attributes. */
function shape(
  doc: Document,
  name: string,
  attributes: Readonly<Record<string, string>>,
): SVGElement {
  const element = doc.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value);
  return element;
}

/** The gradient the beam moves: transparent tail, solid head. */
function beamGradient(doc: Document): SVGElement {
  const gradient = shape(doc, 'linearGradient', {
    id: 'docs-beam',
    gradientUnits: 'userSpaceOnUse',
  });
  for (const [offset, opacity] of [
    ['0%', '0'],
    ['88%', '1'],
    ['100%', '0'],
  ] as const)
    gradient.append(
      shape(doc, 'stop', {
        offset,
        style: `stop-color:var(--war-color-primary);stop-opacity:${opacity}`,
      }),
    );
  return gradient;
}

export default motionExample({
  featureId: 'MOTION-F5',
  title: 'Edge beam',
  description: 'A light beam that travels along an SVG edge.',
  expectedBehavior:
    'The beam runs from left to right, once or in a loop. With reduced motion only the edge is drawn.',
  controls: [check('repeat', 'Repeat', true)],
  render(target, values) {
    const doc = target.ownerDocument;
    const svg = shape(doc, 'svg', {
      viewBox: '0 0 340 120',
      width: '340',
      height: '120',
      'aria-label': 'An edge between two nodes',
      role: 'img',
    });
    const edge = { d: PATH, fill: 'none', 'stroke-width': '3' };
    const gradient = beamGradient(doc);
    svg.append(
      gradient,
      shape(doc, 'path', { ...edge, stroke: 'var(--war-color-border)' }),
    );
    target.append(svg);
    if (forced(values)) return;
    const beam = shape(doc, 'path', { ...edge, stroke: 'url(#docs-beam)' });
    svg.append(beam);
    const run = animateBeam(gradient, {
      from: { x: 20, y: 90 },
      to: { x: 320, y: 30 },
      repeat: values.repeat === true,
    });
    void run.finished.then(() => beam.remove());
  },
  sources: motionSources(
    `import { WarAnimatedBeam } from '@warlockcode/warui-react';

<svg>
  <path d={d} fill="none" stroke="var(--war-color-border)" />
  <WarAnimatedBeam d={d} from={source} to={target} duration={1200} repeat />
</svg>`,
    `import { animateBeam } from '@warlockcode/warui-core/motion';

// gradient: <linearGradient gradientUnits="userSpaceOnUse"> used as the path stroke
const run = animateBeam(gradient, { from: source, to: target });`,
  ),
});
