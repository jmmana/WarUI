import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F16',
  title: 'Transition lifecycle events',
  expected:
    'war-transition-start and war-transition-end report each height transition.',
  controls: [],
  attributes: () => [['duration', '400']],
  setup: (accordion, _values, log) => {
    for (const name of ['transition-start', 'transition-end'])
      accordion.addEventListener(`war-${name}`, (event) =>
        log(`${name}: ${(event as CustomEvent).detail.value}`),
      );
  },
});
