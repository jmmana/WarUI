import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A04-F10',
  title: 'Validation and out-of-range clamping',
  description:
    'Out-of-range jumps are clamped or rejected, and custom rules can refuse.',
  expected:
    '99 clamps to 10; in reject mode it shows an error. Page 7 is refused.',
  attributes: [
    ['total-items', '95'],
    ['show-quick-jumper', true],
  ],
  events: ['war-jump', 'war-jump-error'],
  setup({ element, button }) {
    element.validateJump = (page: number) =>
      page === 7 ? 'Page 7 is archived' : undefined;
    for (const policy of ['clamp', 'reject'])
      button(policy, () => {
        element.jumperOutOfRange = policy;
      });
  },
});
