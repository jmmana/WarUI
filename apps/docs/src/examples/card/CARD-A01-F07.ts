import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F07',
  title: 'Divider between regions',
  expectedBehavior: 'Lines appear only between existing regions.',
  controls: [check('divided', 'divided', true)],
  attributes: { heading: 'Settings', body: 'Email and push preferences.' },
  markup: '<war-button slot="actions">Save</war-button>',
});
