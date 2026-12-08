import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F11',
  title: 'Form submission & validation preservation inside <WarBottomSheet>',
  expected:
    'A sticky footer button submits the form by id; invalid fields are scrolled into view.',
  props: { snapPoints: 'half:60%' },
  body: (k) => {
    const form = k.el(
      'form',
      { id: 'bott-a10-f11' },
      k.field('Required name', { required: '' }),
      ...k.rows(20),
      k.field('Last', {}),
    );
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      k.log('form submitted');
    });
    return [
      form,
      k.el('button', { slot: 'footer', form: 'bott-a10-f11' }, 'Submit'),
    ];
  },
});
