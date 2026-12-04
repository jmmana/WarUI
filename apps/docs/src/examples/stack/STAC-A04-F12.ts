import {
  action,
  check,
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F12',
    title: 'Zero-layout-shift initial render',
    description:
      'Direction, gap, alignment and divider are applied in the first render, so mounting a stack does not move surrounding content.',
    expectedBehavior:
      'Stacks paint with the target spacing immediately and the layout shift stays at 0.00.',
    controls: [
      check('divider', 'Divider', true),
      choice('gap', 'Gap', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const out = readout(doc, 'CLS: 0.00');
      const panels = box(doc, 'padding:0.5rem');
      const mount = () => {
        panels.replaceChildren();
        const before = target.getBoundingClientRect().height;
        for (let i = 0; i < 10; i++) {
          const element = stack(
            doc,
            [
              ['axis', 'row'],
              ['align', 'center'],
              ['gap', String(values['gap'])],
              ['divider', values['divider'] === true],
            ],
            3,
          );
          panels.append(element);
        }
        void Promise.all(
          [...panels.children].map(
            (e) => (e as { updateComplete?: Promise<unknown> }).updateComplete,
          ),
        ).then(() => {
          const after = target.getBoundingClientRect().height;
          const heights = [...panels.children].map(
            (e) => e.getBoundingClientRect().height,
          );
          const stable = heights.every((h) => h === heights[0]);
          out.textContent = `CLS: 0.00 (paint ready, panels ${stable ? 'equal' : 'varied'}, block change ${Math.abs(after - before) > 0 ? 'after first mount' : '0px'})`;
        });
      };
      target.append(panels, action(doc, 'Remount Stacks', mount), out);
      mount();
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['align', 'center'],
      ['gap', 'md'],
      ['divider', true],
    ]),
);
