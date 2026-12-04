import {
  check,
  frame as box,
  num,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F06',
    title: 'Graceful fallback when ResizeObserver is unavailable',
    description:
      'Every ResizeObserver access is guarded. Where it is missing or throws, the stack keeps rendering with the window width and the static props.',
    expectedBehavior:
      'The stack renders and updates without throwing when ResizeObserver is absent.',
    controls: [
      check('observer', 'ResizeObserver available', true),
      num('width', 'Container width (px)', 600, 280, 840),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const available = values['observer'] === true;
      const scope = globalThis as { ResizeObserver?: unknown };
      const real = scope.ResizeObserver;
      if (!available) scope.ResizeObserver = undefined;
      const element = stack(
        doc,
        [
          ['responsive-basis', 'container'],
          ['responsive-axis', 'base:column md:row'],
        ],
        3,
      );
      const out = readout(doc);
      target.append(
        box(
          doc,
          `inline-size:${Number(values['width'])}px;max-inline-size:100%;padding:0.5rem`,
          element,
        ),
        out,
      );
      void element.updateComplete.then(() => {
        scope.ResizeObserver = real;
        out.textContent = `ResizeObserver ${available ? 'available' : 'missing (simulated)'}; axis=${element.getAxis()}`;
      });
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['responsive-basis', 'container'],
      ['responsive-axis', 'base:column md:row'],
    ]),
);
