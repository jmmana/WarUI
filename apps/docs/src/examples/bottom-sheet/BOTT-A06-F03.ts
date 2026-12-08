import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F03',
  title: 'External form submission',
  expected:
    'The footer action submits the named form; an empty required field blocks it.',
  props: {
    actions: [
      { id: 'save', label: 'Submit', primary: true, form: 'bott-a06-f03' },
    ],
  },
  body: (k) => {
    const form = k.el(
      'form',
      { id: 'bott-a06-f03' },
      k.field('Email', { type: 'email', required: '' }),
    );
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      k.log('submitted once');
    });
    return [form];
  },
});
