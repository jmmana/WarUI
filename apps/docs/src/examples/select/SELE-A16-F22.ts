import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F22',
  title: 'Reduced motion for label and loading animations',
  description:
    'With prefers-reduced-motion, the panel fade, floating label and loading skeleton stop animating.',
  attributes: [
    ['floating-label', true],
    ['loading', true],
  ],
});
