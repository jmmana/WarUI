import { sharedListenerCount } from '@warlockcode/warui';
import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F03',
  'Many dropdowns on one page',
  'Panels are created on open and one document listener serves every dropdown; start-up cost per trigger is measured.',
  {
    attributes: [['register-shortcuts', '']],
    setup: ({ drop, stage, el, button, log }) => {
      const count = el('input', '', {
        type: 'range',
        min: '10',
        max: '1000',
        step: '10',
        value: '200',
        'aria-label': 'Trigger count',
      }) as HTMLInputElement;
      const grid = el('div');
      grid.style.cssText =
        'display:flex;flex-wrap:wrap;gap:2px;max-inline-size:100%';
      stage.append(count, grid);
      const build = () => {
        const n = Number(count.value);
        const start = performance.now();
        const nodes = Array.from({ length: n }, (_, i) => {
          const d = el('war-dropdown', '', {
            placeholder: `${i + 1}`,
            'register-shortcuts': '',
          }) as typeof drop;
          d.items = drop.items;
          return d;
        });
        grid.replaceChildren(...nodes);
        void Promise.all(nodes.map((d) => d.updateComplete)).then(() => {
          const ms = performance.now() - start;
          const rendered = nodes.reduce(
            (sum, d) =>
              sum + d.shadowRoot!.querySelectorAll('[data-id]').length,
            0,
          );
          log(
            `${n} triggers in ${ms.toFixed(0)} ms (${(ms / n).toFixed(2)} ms each), item nodes before opening: ${rendered}, document listeners: ${sharedListenerCount()}`,
          );
        });
      };
      count.addEventListener('change', build);
      build();
    },
    code: 'drop.lazyPanel = true; // default: the item list renders only while open\nsharedListenerCount(); // 1 for the whole document',
  },
);
