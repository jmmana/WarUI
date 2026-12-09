import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

let seed = 7;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F11',
  title: 'Keyed data replacement and reconciliation',
  description:
    'setData() called again reconciles by key: existing nodes stay where they are, new ones appear, removed ones go.',
  expectedBehavior:
    'In byKey mode existing nodes keep their position and only the changes show; in replace mode the layout restarts on every tick. Pause stops the feed.',
  controls: [
    {
      name: 'reconcile',
      label: 'Reconcile mode',
      type: 'select',
      default: 'byKey',
      options: [
        { value: 'byKey', label: 'byKey' },
        { value: 'replace', label: 'replace' },
      ],
    },
    { name: 'preserveLayout', label: 'Preserve layout', type: 'checkbox', default: true },
    { name: 'paused', label: 'Pause feed', type: 'checkbox', default: false },
  ],
  setup(element, values, target) {
    element.reconcile = values.reconcile === 'replace' ? 'replace' : 'byKey';
    element.preserveLayoutOnUpdate = values.preserveLayout !== false;
    let ids = [1, 2, 3, 4, 5, 6];
    let next = 7;
    const log = target.ownerDocument.createElement('output');
    log.setAttribute('aria-live', 'polite');
    target.append(log);
    element.addEventListener('war-data-reconciled', (event) => {
      const d = (event as CustomEvent<{ added: string[]; removed: string[]; updated: string[] }>).detail;
      log.textContent = `added ${d.added.length}, removed ${d.removed.length}, updated ${d.updated.length}`;
    });
    const push = () => {
      const edges = ids.slice(1).map((id, i) => ({ from: ids[i], to: id }));
      element.setData(ids.map((id) => ({ id, text: `Item ${id}` })), edges);
    };
    push();
    element.fitToContent();
    if (values.paused) return;
    const timer = setInterval(() => {
      if (!element.isConnected) return clearInterval(timer);
      if (rand() < 0.5 && ids.length > 3) ids.splice(Math.floor(rand() * ids.length), 1);
      else ids = [...ids, next++];
      push();
    }, 3000);
  },
});
