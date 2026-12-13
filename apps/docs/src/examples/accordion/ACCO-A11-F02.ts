import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F02',
  title: 'Web Component adapter: custom elements',
  expected:
    'Setting value updates the open items. Each user or programmatic change dispatches war-value-change with {value, previousValue, source}; the event bubbles and is composed.',
  controls: [
    choice('mode', 'expand-mode attribute', 'single', ['single', 'multiple']),
    check('collapsible', 'collapsible', true),
    choice('via', 'Set value via', 'property', ['property', 'attribute']),
  ],
  attributes: (values) => [['expand-mode', String(values.mode)]],
  markup: () =>
    ['q1', 'q2', 'q3']
      .map(
        (id, i) =>
          `<war-accordion-item value="${id}" header="Question ${i + 1}"${i === 2 ? ' disabled' : ''}><p slot="panel">Answer ${i + 1}</p></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    accordion.collapsible = Boolean(values.collapsible);
    const multiple = values.mode === 'multiple';
    if (values.via === 'attribute')
      accordion.setAttribute('value', multiple ? 'q1,q2' : 'q2');
    else accordion.value = multiple ? ['q1', 'q2'] : 'q2';
    accordion.addEventListener('war-value-change', (event) => {
      const detail = (event as CustomEvent<{ value: string | string[] | null }>)
        .detail;
      accordion.value = detail.value;
      log(JSON.stringify(detail));
    });
    button("expand('q1')", () => void accordion.expand('q1'));
    button("collapse('q1')", () => void accordion.collapse('q1'));
  },
});
