import {
  setWarAccordionDefaults,
  resetWarAccordionDefaults,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F05',
  title: 'Angular-style two-way binding and global config',
  expected:
    'Clicking a trigger updates the bound value and the derived breadcrumb. External writes update the panels. The global config changes the defaults of every instance created afterwards.',
  controls: [
    choice('type', 'type', 'single', ['single', 'multiple']),
    check('collapsible', 'Global default: collapsible', true),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    resetWarAccordionDefaults();
    setWarAccordionDefaults({ collapsible: Boolean(values.collapsible) });
    const created = accordion.ownerDocument.createElement('war-accordion-list');
    accordion.collapsible = Boolean(values.collapsible);
    accordion.expandMode = values.type === 'multiple' ? 'multiple' : 'single';
    accordion.items = ['details', 'shipping', 'payment'].map((value) => ({
      value,
      header: value,
      content: `${value} section`,
    }));
    const breadcrumb = (value: unknown) =>
      log(
        `Home > ${[value].flat().filter(Boolean).join(' > ') || '(none)'}  (new instances collapsible: ${String(created.collapsible)})`,
      );
    accordion.value = values.type === 'multiple' ? ['details'] : 'details';
    accordion.addEventListener('war-value-change', (event) => {
      const next = (event as CustomEvent<{ value: string | string[] | null }>)
        .detail.value;
      accordion.value = next;
      breadcrumb(next);
    });
    button('Set signal to payment', () => {
      accordion.value = values.type === 'multiple' ? ['payment'] : 'payment';
      breadcrumb('payment');
    });
    breadcrumb('details');
    resetWarAccordionDefaults();
  },
});
