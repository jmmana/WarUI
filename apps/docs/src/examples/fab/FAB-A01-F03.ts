import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F03',
    title: 'Mini and large sizes',
    description:
      'sm (mini), md and lg sizes, or a custom diameter with size-px (24 to 160). Touch targets stay at least 44px.',
    expectedBehavior:
      'Changing the size resizes the button; invalid sizes fall back to md.',
    controls: [choice('size', 'Size', 'lg', ['sm', 'md', 'lg'])],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Create'],
        ['size', String(values.size)],
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Create'],
      ['size', 'lg'],
    ]),
);
