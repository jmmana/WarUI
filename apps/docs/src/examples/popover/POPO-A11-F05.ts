import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F05',
  'Many instances on one page',
  'Bodies render only while open and closed popovers hold no listeners; cost per instance is measured.',
  {
    attributes: [],
    setup: ({ pop, stage, el, button, log }) => {
      const count = el('input', '', {
        type: 'range',
        min: '10',
        max: '500',
        step: '10',
        value: '200',
        'aria-label': 'Instance count',
      }) as HTMLInputElement;
      const grid = el('div');
      grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:2px';
      stage.append(count, grid);
      const build = () => {
        const n = Number(count.value);
        const start = performance.now();
        const nodes = Array.from(
          { length: n },
          (_, i) =>
            el('war-popover', '', {
              heading: `P${i}`,
              content: 'Body',
            }) as typeof pop,
        );
        for (const node of nodes)
          node.append(
            el('button', `${nodes.indexOf(node) + 1}`, { slot: 'trigger' }),
          );
        grid.replaceChildren(...nodes);
        void Promise.all(nodes.map((p) => p.updateComplete)).then(() => {
          const ms = performance.now() - start;
          const parts = nodes.reduce(
            (sum, p) =>
              sum + p.shadowRoot!.querySelectorAll('[part="content"]').length,
            0,
          );
          const listeners = nodes.reduce(
            (sum, p) => sum + p.diagnostics().listeners,
            0,
          );
          log(
            `${n} instances in ${ms.toFixed(0)} ms (${(ms / n).toFixed(2)} ms each), body parts rendered: ${parts}, listeners: ${listeners}`,
          );
        });
      };
      count.addEventListener('change', build);
      build();
    },
    code: 'pop.lazyParts = true; // default: body renders only while open\\npop.diagnostics().listeners; // 0 while closed',
  },
);
