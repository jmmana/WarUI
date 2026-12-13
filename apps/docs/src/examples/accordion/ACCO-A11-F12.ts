import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F12',
  title: 'Validation-aware panels',
  expected:
    'On submit the first invalid section expands and its field receives focus, and headers show badges such as "1 error". With "all" every invalid section expands. With "off" nothing expands but the badges still show.',
  controls: [
    choice('reveal', 'revealInvalid', 'first', ['first', 'all', 'off']),
    check('focus', 'focusFirstInvalid', true),
  ],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () =>
    ['Account', 'Address', 'Payment', 'Notes']
      .map(
        (name, i) =>
          `<war-accordion-item value="${name}" header="${name}"><label slot="panel">${name} <input name="${name}" ${i < 2 ? 'required' : ''}></label></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    accordion.revealInvalid = values.reveal as 'first' | 'all' | 'off';
    accordion.focusFirstInvalid = Boolean(values.focus);
    const form = accordion.ownerDocument.createElement('form');
    form.noValidate = true;
    accordion.before(form);
    form.append(accordion);
    accordion.on('invalid-reveal', (event) =>
      log(`Revealed: ${event.detail.ids.join(', ')}`),
    );
    button('Submit', () => form.reportValidity());
  },
});
