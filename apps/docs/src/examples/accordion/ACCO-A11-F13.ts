import { bindFormSection } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F13',
  title: 'Form library integration recipes',
  expected:
    'Editing a field shows a modified marker on the section header. Invalid sections show an error badge once touched. Reset clears all indicators. The utility works without any form library.',
  controls: [
    choice('library', 'Recipe', 'native', [
      'native',
      'react-hook-form',
      'angular-reactive',
      'vee-validate',
      'superforms',
    ]),
  ],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () =>
    ['Profile', 'Contact', 'Billing']
      .map(
        (name) =>
          `<war-accordion-item value="${name}" header="${name}" default-open><label slot="panel">${name} <input name="${name}" value="${name} value" required></label></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    const binding = bindFormSection(accordion, (id, status) =>
      log(
        `${String(values.library)} recipe: ${id} dirty=${String(status.dirty)} invalid=${String(status.invalid)} touched=${String(status.touched)}`,
      ),
    );
    button('Mark all touched', () => binding.markAllTouched());
    button('Reset', () => binding.reset());
  },
});
