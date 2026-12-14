import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A13-F18',
  title: 'Focus appearance and focus not obscured',
  description:
    'The focus ring is at least 2px and options scroll into view with a margin so sticky UI does not cover them.',
  attributes: [['sticky-groups', true]],
  setup(element) {
    Object.assign(element, {
      options: Array.from({ length: 40 }, (_, i) => `Option ${i + 1}`),
    });
  },
});
