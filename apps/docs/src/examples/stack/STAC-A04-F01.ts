import {
  frame as box,
  num,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F01',
    title: 'Container-aware responsive stack layout',
    description:
      'With responsive-basis="container" the stack observes its parent with a ResizeObserver, so responsive-axis and responsive-gap follow the pane width, not the window width.',
    expectedBehavior:
      'The stack switches axis and gap as the pane width changes, without resizing the window.',
    controls: [num('pane-width', 'Pane width (px)', 520, 260, 760)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['responsive-basis', 'container'],
          ['responsive-axis', 'base:column md:row'],
          ['responsive-gap', 'base:xs md:lg'],
          ['breakpoints', 'md:520'],
        ],
        3,
      );
      const out = readout(doc);
      const show = () => {
        out.textContent = `axis=${element.getAxis()} gap=${element.getGap()}`;
      };
      const pane = box(
        doc,
        `inline-size:${Number(values['pane-width'])}px;padding:0.5rem;max-inline-size:100%`,
        element,
      );
      target.append(pane, out);
      void element.updateComplete.then(show);
      if (typeof ResizeObserver === 'function')
        new ResizeObserver(
          () => void element.updateComplete.then(show),
        ).observe(pane);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['responsive-basis', 'container'],
      ['responsive-axis', 'base:column md:row'],
      ['responsive-gap', 'base:xs md:lg'],
      ['breakpoints', 'md:520'],
    ]),
);
