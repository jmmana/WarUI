import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F03',
    title: 'Hide on scroll down',
    description:
      'hide-on-scroll slides the FAB away while the content scrolls down and brings it back on scroll up or at the top. scroll-threshold sets how far you must scroll before the direction counts; it never hides while focused or on short pages.',
    expectedBehavior:
      'Scrolling the box down hides the FAB, scrolling up shows it again, and tiny movements are ignored.',
    controls: [
      check('hide-on-scroll', 'Hide on scroll', true),
      choice('scroll-threshold', 'Threshold (px)', '10', [
        '0',
        '10',
        '50',
        '120',
      ]),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['position', 'bottom-end'],
        ['scroll-threshold', String(values['scroll-threshold'])],
      ];
      if (values['hide-on-scroll']) attributes.push(['hide-on-scroll', true]);
      mountStage(target, attributes, { scroller: true });
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['hide-on-scroll', true],
    ]),
);
