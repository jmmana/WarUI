import {
  reliabilityExample,
  native,
  panel,
  slider,
} from '../../lib/collapse-reliability-example.js';

export default reliabilityExample(
  'COLL-A09-F04',
  'Memory and cleanup',
  'Mount and remove the panel many times. Observers return to zero and every listener is released.',
  [slider('cycles', 'Cycles', 500, 1, 5000)],
  async (target, { cycles }) => {
    const { sharedObserverCount } =
      await import('@warlockcode/warui/components/collapse/reliability');
    const view = await native(target);
    const output = panel(target, 'Memory readout');
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Run mount loop';
    button.onclick = () => {
      const doc = target.ownerDocument;
      const add = doc.addEventListener;
      const remove = doc.removeEventListener;
      let added = 0;
      let removed = 0;
      doc.addEventListener = function (...args: Parameters<typeof add>) {
        added += 1;
        return add.apply(this, args);
      };
      doc.removeEventListener = function (...args: Parameters<typeof remove>) {
        removed += 1;
        return remove.apply(this, args);
      };
      const holder = doc.createElement('div');
      target.append(holder);
      for (let at = 0; at < Number(cycles); at += 1) {
        holder.append(view);
        view.remove();
      }
      holder.remove();
      doc.addEventListener = add;
      doc.removeEventListener = remove;
      target.insertBefore(view, button);
      output.value = `${Number(cycles)} cycles: listeners added ${added}, removed ${removed}, shared observers ${sharedObserverCount()}`;
    };
    target.append(button);
  },
  '<war-collapse id="panel" label="Details"></war-collapse>\n<script>panel.destroy(); // releases everything and removes the element</script>',
);
