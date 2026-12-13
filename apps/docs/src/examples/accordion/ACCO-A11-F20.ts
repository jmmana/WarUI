import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F20',
  title: 'Using the Web Component inside React, Vue, Angular and Svelte',
  expected:
    'The property path passes real arrays. The attribute path serialises to a comma string. Events bubble and are composed so every host can listen; React 18 uses a ref listener, React 19 binds onwar-value-change.',
  controls: [
    choice('via', 'Pass value as', 'property', ['property', 'attribute']),
    choice('host', 'Host framework', 'react-19', [
      'react-18',
      'react-19',
      'vue',
      'angular',
      'svelte',
    ]),
  ],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () =>
    ['a', 'b', 'c']
      .map(
        (id) =>
          `<war-accordion-item value="${id}" header="Item ${id}"><p slot="panel">${id}</p></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log) {
    if (values.via === 'attribute') accordion.setAttribute('value', 'a,b');
    else accordion.value = ['a', 'b'];
    const notes: Record<string, string> = {
      'react-18': 'ref + addEventListener("war-value-change")',
      'react-19': '<war-accordion-list value={value} onwar-value-change={...}>',
      vue: 'compilerOptions.isCustomElement + :value.prop="value" @war-value-change',
      angular: 'CUSTOM_ELEMENTS_SCHEMA + [value] + (war-value-change)',
      svelte: '<war-accordion-list {value} onwar-value-change={...}>',
    };
    log(`${String(values.host)}: ${notes[String(values.host)] ?? ''}`);
    accordion.addEventListener('war-value-change', (event) => {
      const detail = (event as CustomEvent<{ value: string[] }>).detail;
      accordion.value = detail.value;
      log(`${String(values.host)} received ${JSON.stringify(detail.value)}`);
    });
  },
});
