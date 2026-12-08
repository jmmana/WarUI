import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F05',
  'Many instances on one page',
  'A hundred lists share one scroll listener.',
  {
    setup: async ({ d, stage, log, button, el, make }) => {
      button('Add 100', async () => {
        const start = performance.now();
        const host = el('div', '', {
          style: 'order:3;block-size:16rem;overflow:auto',
        });
        stage.append(host);
        for (let i = 0; i < 100; i += 1) {
          const node = make({ label: `List ${i + 1}` });
          node.items = d.items;
          node.container = d.container;
          host.append(node);
        }
        await d.updateComplete;
        log(`100 created in ${Math.round(performance.now() - start)} ms`);
      });
    },
    code: "button('Add 100', async () => {\n  const start = performance.now();\n  const host = el('div', '', { style: 'order:3;block-size:16rem;overflow:auto' });\n  stage.append(host);\n  for (let i = 0; i < 100; i += 1) { const node = make({ label: `List ${i + 1}` }); node.items = d.items; node.container = d.container; host.append(node); }\n  await d.updateComplete;\n  log(`100 created in ${Math.round(performance.now() - start)} ms`);\n});",
  },
);
