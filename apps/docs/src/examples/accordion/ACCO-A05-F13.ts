import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F13',
  title: 'Content lifecycle events',
  expected:
    'war-content-mount, war-content-unmount, war-content-load and war-content-error describe the panel life.',
  controls: [],
  markup: () => item('data', 'Remote data', ' mount="unmount"'),
  setup: (accordion, _values, log) => {
    const first = accordion.getItems()[0]!;
    first.loader = () =>
      new Promise((resolve) => setTimeout(() => resolve('Loaded.'), 300));
    for (const name of [
      'content-mount',
      'content-unmount',
      'content-load',
      'content-error',
    ])
      first.addEventListener(`war-${name}`, () => log(name));
  },
});
