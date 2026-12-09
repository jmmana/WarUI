import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A06-F06',
  title: 'refresh() and getState() snapshot',
  description:
    'getState returns a snapshot; refresh reloads and emits war-refresh.',
  expected: 'The log shows the state and the refresh event.',
  attributes: [['total-items', '95']],
  events: ['war-refresh'],
  setup({ element, log, button }) {
    button('getState()', () => log(JSON.stringify(element.getState())));
    button('refresh()', () => element.refresh());
  },
});
