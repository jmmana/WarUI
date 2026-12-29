import { dependencyExample } from '../../lib/calendar-dependency-demo.js';

export default dependencyExample({
  featureId: 'CALE-A15-F14',
  title: 'Dependency Rules',
  description: 'Linked events keep their order: finish-to-start, start-to-start, finish-to-finish or start-to-finish, with a lag or a lead.',
  expectedBehavior: 'Moving Drywall too close to Electrical is refused with a message and the broken link is highlighted.',
  api: [
    { kind: 'Option', name: 'dependencies', type: '{ from, to, type?, lag? }[] | null', description: 'The links; lag is in minutes and may be negative. Set a new array to change them.' },
    { kind: 'Option', name: 'showDependencies', type: 'boolean', description: 'Draws the links as arrows.' },
    { kind: 'Event', name: 'dependencyViolation', type: '{ reason, dependencies, change }', description: 'A refused change, or a circle or missing event in the data.' },
  ],
  options: {
    dependencies: [
      { from: 'frame', to: 'wire', lag: 30 },
      { from: 'wire', to: 'wall', lag: 30 },
      { from: 'wall', to: 'paint', lag: 30 },
    ],
    showDependencies: true,
    rejectionFeedback: { mode: 'toast' },
  },
  controls: 'links',
});
