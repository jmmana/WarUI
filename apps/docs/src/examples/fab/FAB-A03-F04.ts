import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F04',
    title: 'Shrink to icon on scroll',
    description:
      'collapse-on-scroll collapses an extended FAB to its icon while the page scrolls and expands it again when scrolling stops. The accessible name never changes and reduced motion removes the animation.',
    expectedBehavior:
      'While scrolling the label folds away leaving the icon; after the idle delay the label returns.',
    controls: [
      check('collapse-on-scroll', 'Collapse on scroll', true),
      choice('collapse-delay', 'Idle delay (ms)', '300', ['0', '300', '1000']),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['position', 'bottom-end'],
        ['extended', true],
        ['collapse-delay', String(values['collapse-delay'])],
      ];
      if (values['collapse-on-scroll'])
        attributes.push(['collapse-on-scroll', true]);
      mountStage(target, attributes, { scroller: true });
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['extended', true],
      ['collapse-on-scroll', true],
    ]),
);
