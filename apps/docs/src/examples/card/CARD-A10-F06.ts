import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F06',
  title: 'Validation summary linked to a form',
  expectedBehavior:
    'The card lists the messages of the invalid controls of the form and hides them when they are valid again.',
  controls: [check('hide-when-valid', 'Hide when valid', true)],
  attributes: { heading: 'Please fix', 'validation-for': 'a10-f06-form' },
  markup: '',
  group: (card) => {
    const doc = card.ownerDocument;
    const form = doc.createElement('form');
    form.id = 'a10-f06-form';
    form.noValidate = true;
    form.innerHTML =
      '<label>Email <input id="a10-f06-email" type="email" required></label> <button type="submit">Validate</button> <button type="reset">Reset</button>';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.reportValidity();
    });
    const wrap = withTools(card, [], ['war-validation-change']);
    wrap.prepend(form);
    return wrap;
  },
});
