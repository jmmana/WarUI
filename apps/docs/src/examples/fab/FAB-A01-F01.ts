import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F01',
    title: 'Standard circular FAB',
    description:
      'A circular floating button with an icon and a resting shadow. The label is the accessible name of an icon-only FAB.',
    expectedBehavior:
      'Clicking the button emits war-click; disabled blocks it; the size follows the control.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      check('disabled', 'Disabled'),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Create'],
        ['size', String(values.size)],
        ...(values.disabled ? ([['disabled', true]] as [string, true][]) : []),
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Create'],
    ]),
);
