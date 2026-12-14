import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F12',
  title: 'State persistence recipe',
  expected:
    'Saving getState on change and calling setState on load restores the state.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  setup: (accordion, _values, log) => {
    const key = 'war-accordion-recipe';
    const saved = sessionStorage.getItem(key);
    if (saved)
      accordion.setState(JSON.parse(saved) as string[], { silent: true });
    accordion.addEventListener('war-expanded-change', () => {
      sessionStorage.setItem(
        key,
        JSON.stringify(accordion.getState().expanded),
      );
      log(`saved ${sessionStorage.getItem(key)}`);
    });
  },
});
