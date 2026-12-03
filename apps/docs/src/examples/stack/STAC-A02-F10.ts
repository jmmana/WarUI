import {
  apply,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A02-F10',
    title: 'Stretch to fill the cross axis',
    description:
      'align stretch (the default) widens items without a fixed width to the full stack width.',
    expectedBehavior:
      'Items without a fixed cross-axis size stretch when align is stretch; fixed ones stay.',
    controls: [choice('align', 'Align', 'stretch', ['stretch', 'start'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 3, [
        'Auto width card',
        'Fixed 8rem card',
        'Auto width input',
      ]);
      (element.children[1] as HTMLElement).style.inlineSize = '8rem';
      apply(element, values, ['align']);
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['align', 'stretch']]),
);
