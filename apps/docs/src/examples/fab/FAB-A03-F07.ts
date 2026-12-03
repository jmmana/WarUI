import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F07',
    title: 'Show only on some routes or sections',
    description:
      'show-in lists route patterns (* is one segment, ** any number, :id a parameter), section selectors and ! exclusions. route tells the FAB the current route when a router owns the URL.',
    expectedBehavior:
      'The FAB is visible only for routes under /docs and hidden for the others; changing the route updates it at once.',
    controls: [
      choice('route', 'Current route', '/docs/intro', [
        '/docs/intro',
        '/blog',
        '/',
      ]),
    ],
    render(target, values) {
      mountStage(target, [
        ['position', 'bottom-end'],
        ['show-in', '/docs/**'],
        ['route', String(values.route)],
      ]);
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['show-in', '/docs/**'],
      ['route', '/docs/intro'],
    ]),
);
