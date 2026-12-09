import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F03',
  'Incremental updates and animation',
  'Only the changed nodes update; the inputs are not rebuilt.',
  {
    attributes: [['label', 'Incremental']],
    setup: async ({ g, log, button }) => {
      g.inputs = [{ name: 'a' }, { name: 'b' }];
      button('Update part b', async () => {
        const nodes = [...g.shadowRoot!.querySelectorAll('input')];
        const seen: MutationRecord[] = [];
        const watch = new MutationObserver((list) => seen.push(...list));
        watch.observe(g.shadowRoot!, {
          subtree: true,
          childList: true,
          attributes: true,
        });
        g.setValue('b', String(Date.now() % 1000));
        await g.updateComplete;
        seen.push(...watch.takeRecords());
        watch.disconnect();
        log(
          `${seen.length} DOM mutations, inputs kept: ${[...g.shadowRoot!.querySelectorAll('input')].every((n, i) => n === nodes[i])}`,
        );
      });
    },
    code: "g.inputs = [{ name: 'a' }, { name: 'b' }];\nbutton('Update part b', async () => { const nodes = [...g.shadowRoot!.querySelectorAll('input')]; const seen: MutationRecord[] = []; const watch = new MutationObserver((list) => seen.push(...list)); watch.observe(g.shadowRoot!, { subtree: true, childList: true, attributes: true }); g.setValue('b', String(Date.now() % 1000)); await g.updateComplete; seen.push(...watch.takeRecords()); watch.disconnect(); log(`${seen.length} DOM mutations, inputs kept: ${[...g.shadowRoot!.querySelectorAll('input')].every((n, i) => n === nodes[i])}`); });",
  },
);
