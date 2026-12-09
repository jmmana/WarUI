import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F17',
  title: 'Forced colors, reduced motion, and reflow',
  description: 'Works in forced colors, reduced motion and narrow screens.',
  expectedBehavior:
    'Long text wraps inside the screen; forced colors keep a border.',
  code: '// built in',
  run({ toast, button }) {
    button('Long message', () =>
      toast.error(
        'A very long identifier_without_spaces_that_would_overflow_a_narrow_screen_if_it_did_not_wrap',
        { duration: 8000 },
      ),
    );
  },
});
