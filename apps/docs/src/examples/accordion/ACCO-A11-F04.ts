import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F04',
  title: 'Vue-style v-model and named models',
  expected:
    'Toggling items updates the bound value immediately. Editing the bound value updates the UI. Items listed in disabledItems render as disabled and cannot be toggled.',
  controls: [
    choice('type', 'expand-mode', 'multiple', ['single', 'multiple']),
    check('billing', 'disabledItems includes billing', true),
  ],
  attributes: (values) => [['expand-mode', String(values.type)]],
  markup: () =>
    ['intro', 'billing', 'review']
      .map(
        (id) =>
          `<war-accordion-item value="${id}" header="${id}"><p slot="panel">${id} details</p></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    const multiple = values.type === 'multiple';
    accordion.value = multiple ? ['intro'] : 'intro';
    accordion.disabledItems = values.billing ? ['billing'] : [];
    const show = () => log(`modelValue = ${JSON.stringify(accordion.value)}`);
    accordion.addEventListener('war-value-change', (event) => {
      accordion.value = (
        event as CustomEvent<{ value: string | string[] | null }>
      ).detail.value;
      show();
    });
    button('Set ref to review', () => {
      accordion.value = multiple ? ['review'] : 'review';
      show();
    });
    show();
  },
});
