import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F17',
  title: 'Progressive enhancement with a native details/summary fallback',
  expected:
    'Without JavaScript the native details elements toggle (and single mode works where details[name] is supported). With JavaScript the upgrade keeps the open state and adds enhanced keyboard support and events.',
  controls: [
    choice('grouping', 'details name grouping', 'single', [
      'single',
      'multiple',
    ]),
  ],
  attributes: () => [['render-mode', 'progressive']],
  markup: (values) =>
    ['Shipping', 'Returns', 'Warranty']
      .map(
        (name, i) =>
          `<details${values.grouping === 'single' ? ' name="faq"' : ''} id="${name.toLowerCase()}"${i === 1 ? ' open' : ''}><summary>${name}</summary><p>${name} policy details.</p></details>`,
      )
      .join(''),
  setup(accordion, _values, log) {
    accordion.addEventListener('war-upgrade', (event) =>
      log(
        `Upgraded ${(event as CustomEvent<{ items: number }>).detail.items} native details elements.`,
      ),
    );
  },
});
