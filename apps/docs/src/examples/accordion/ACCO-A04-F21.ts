import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F21',
  title: 'Compositor animation and scroll anchoring',
  expected:
    'Compositor mode animates clipping without per-frame layout reads. Native scroll anchoring preserves the reading position where supported; expand scrolling runs after animation. Profile in a browser to compare frame times.',
  controls: [
    check('compositor', 'Compositor strategy', true),
    check('anchor', 'Scroll anchoring', true),
    check('scroll', 'Scroll into view on expand', false),
  ],
  attributes: (v) => [
    ['animation-strategy', v.compositor ? 'compositor' : 'height'],
    ...(v.scroll ? [['scroll-into-view-on-expand', true] as const] : []),
  ],
  markup: () =>
    Array.from(
      { length: 50 },
      (_, i) =>
        `<war-accordion-item value="section${i}" header="Section ${i}" content="Long page section ${i}"></war-accordion-item>`,
    ).join(''),
  setup: (accordion, v) => {
    accordion.scrollAnchoring = !!v.anchor;
  },
});
