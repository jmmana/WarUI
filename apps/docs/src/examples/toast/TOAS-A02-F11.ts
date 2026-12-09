import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F11',
  title: 'Expand / collapse control',
  description: 'A Show more button reveals clamped text.',
  expectedBehavior:
    'Show more expands the text and the button changes to Show less. aria-expanded follows the state.',
  code: "toast('Notes', { description, lines: 2, expandable: true });",
  run({ toast, button }) {
    const text =
      'Long details that need more space than two lines allow. '.repeat(8);
    button('Show expandable toast', () =>
      toast.info('Release notes', {
        description: text,
        lines: 2,
        expandable: true,
        duration: 0,
      }),
    );
  },
});
