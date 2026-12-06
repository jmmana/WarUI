import {
  action,
  check,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F07',
    title: 'prefers-reduced-motion instant layout/gap transitions',
    description:
      'Detects @media (prefers-reduced-motion: reduce) automatically (respectReducedMotion="true") and honors animated="false" to collapse layout/gap transitions to 0ms.',
    expectedBehavior:
      'Layout and gap updates complete instantaneously in 0ms when reduced motion is active or animated is false.',
    controls: [
      check('reduced-motion', 'Simulate prefers-reduced-motion', true),
      check('animated', 'Animated', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const simReduce = values['reduced-motion'] === true;
      const animated = values['animated'] === true;
      const element = stack(
        doc,
        [
          ['surface', true],
          ['bordered', true],
          ['gap', 'sm'],
        ],
        2,
      );
      element.animated = animated && !simReduce;
      const info = readout(doc);
      const syncInfo = () => {
        info.textContent = `motionReduced=${element.motionReduced} duration=${element.motionReduced ? '0ms' : '150ms'} items=${element.getItemCount()}`;
      };
      const controls = stack(doc, [['axis', 'row'], ['gap', 'xs']], 0);
      controls.append(
        action(doc, 'Add item', () => {
          const item = doc.createElement('div');
          item.textContent = `Item ${element.getItemCount() + 1}`;
          element.append(item);
          void element.updateComplete.then(syncInfo);
        }),
        action(doc, 'Remove item', () => {
          element.lastElementChild?.remove();
          void element.updateComplete.then(syncInfo);
        }),
      );
      target.append(
        box(doc, 'inline-size:24rem;padding:0.5rem', element, controls, info),
      );
      void element.updateComplete.then(syncInfo);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['animated', false],
      ['respect-reduced-motion', true],
    ]),
);
