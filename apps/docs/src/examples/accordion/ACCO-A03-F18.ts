import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F18',
  title: 'Cancelable toggle with trigger source',
  expected: 'Opening Warranty is refused; the source of each request is shown.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    for (const type of ['war-before-expand', 'war-before-collapse'])
      accordion.addEventListener(type, (event) => {
        const { value, source } = (
          event as CustomEvent<{ value: string; source: string }>
        ).detail;
        if (value === 'warranty') event.preventDefault();
        log(
          `${value} by ${source}${event.defaultPrevented ? ': refused' : ''}`,
        );
      });
    button('Open returns from code', () => accordion.open('returns'));
  },
});
