import {
  reliabilityExample,
  native,
  panel,
} from '../../lib/collapse-reliability-example.js';
import { check } from '../../lib/element-example.js';

export default reliabilityExample(
  'COLL-A09-F06',
  'Lazy loading of features',
  'Export loads on first use and shows its state. Turning lazy off loads it at once.',
  [check('lazy', 'Load export on first use', true)],
  async (target, { lazy }) => {
    const view = await native(target);
    const output = panel(target, 'Feature state');
    output.value = 'idle';
    view.addEventListener('war-feature-state', ({ detail }) => {
      output.value =
        detail.state === 'loading' ? 'Loading export feature…' : detail.state;
    });
    const result = target.ownerDocument.createElement('pre');
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Export state';
    button.onclick = () =>
      void view.exportState('csv').then((text) => (result.textContent = text));
    target.append(button, result);
    if (lazy !== true) await view.exportState();
  },
  'const csv = await document.querySelector("war-collapse").exportState("csv"); // loads on first call',
);
