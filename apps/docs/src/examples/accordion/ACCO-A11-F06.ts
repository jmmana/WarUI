import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F06',
  title: 'Svelte-style bind:value with step buttons',
  expected:
    'The bound value changes in both directions. Next opens the following step and closes the previous one in single mode. Each change is logged with its source.',
  controls: [
    choice('type', 'expand-mode', 'single', ['single', 'multiple']),
    check('collapsible', 'collapsible', true),
  ],
  attributes: (values) => [['expand-mode', String(values.type)]],
  markup: () =>
    ['step-1', 'step-2', 'step-3']
      .map(
        (id, i) =>
          `<war-accordion-item value="${id}" header="Step ${i + 1}"><p slot="panel">Do step ${i + 1}.</p></war-accordion-item>`,
      )
      .join(''),
  setup(accordion, values, log, button) {
    const steps = ['step-1', 'step-2', 'step-3'];
    const multiple = values.type === 'multiple';
    let current = 0;
    accordion.collapsible = Boolean(values.collapsible);
    const write = (index: number, source: string) => {
      current = index;
      accordion.value = multiple ? [steps[index]!] : steps[index]!;
      log(`Step ${index + 1} of ${steps.length} (${source})`);
    };
    write(0, 'init');
    accordion.addEventListener('war-value-change', (event) => {
      const detail = (
        event as CustomEvent<{
          value: string | string[] | null;
          source: string;
        }>
      ).detail;
      const picked = [detail.value].flat()[0];
      const index = steps.indexOf(String(picked));
      if (index >= 0) write(index, detail.source);
    });
    button('Next', () => write(Math.min(steps.length - 1, current + 1), 'api'));
    button('Previous', () => write(Math.max(0, current - 1), 'api'));
  },
});
