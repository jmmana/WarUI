import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F11',
    title: 'Icon morphing',
    description:
      'active swaps icon for active-icon with a crossfade and rotation (plus to close); without active-icon the same icon rotates. Instant under reduced motion.',
    expectedBehavior:
      'Toggling active morphs the icon; the accessible name is unchanged.',
    controls: [check('active', 'Active')],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['active-icon', 'x'],
        ['label', 'Menu'],
        ...(values.active ? ([['active', true]] as [string, true][]) : []),
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['active-icon', 'x'],
      ['label', 'Menu'],
      ['active', true],
    ]),
);
