import { dialSource, fabExample, mountDial } from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F06',
    title: 'Nested and multi-level dials',
    description:
      'An action with children opens a nested group beside it, up to three levels deep. ArrowRight (ArrowLeft in RTL) enters a group, the opposite arrow or Escape returns to the parent.',
    expectedBehavior:
      'Choosing Share expands its group; leaf actions fire war-action and close the dial.',
    controls: [],
    render(target, values) {
      const attributes: [string, string | true][] = [['open', true]];
      mountDial(target, attributes, [
        {
          id: 'share',
          label: 'Share',
          icon: '⇪',
          children: [
            { id: 'link', label: 'Copy link', icon: '⛓' },
            {
              id: 'social',
              label: 'Social',
              icon: '☆',
              children: [
                { id: 'one', label: 'Network one' },
                { id: 'two', label: 'Network two' },
              ],
            },
          ],
        },
        { id: 'save', label: 'Save', icon: '✓' },
      ]);
    },
  },
  (frame) =>
    dialSource(
      frame,
      [['open', true]],
      [
        {
          id: 'share',
          label: 'Share',
          icon: '⇪',
          children: [
            { id: 'link', label: 'Copy link', icon: '⛓' },
            {
              id: 'social',
              label: 'Social',
              icon: '☆',
              children: [
                { id: 'one', label: 'Network one' },
                { id: 'two', label: 'Network two' },
              ],
            },
          ],
        },
        { id: 'save', label: 'Save', icon: '✓' },
      ],
    ),
);
