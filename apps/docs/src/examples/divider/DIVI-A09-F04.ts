import {
  button,
  mountDivider,
  panel,
  reliabilityExample,
  slider,
} from '../../lib/divider-reliability-example.js';
import { dividerSharedObserverCount } from '@warlockcode/warui';

export default reliabilityExample(
  'DIVI-A09-F04',
  'Memory and cleanup',
  'Mount and remove the divider in a loop. No observers or timers remain and the element still works after re-attaching.',
  'destroy() / disconnectedCallback',
  'When a focused divider is destroyed, focus moves to its parent so keyboard users do not lose their place.',
  [slider('cycles', 'Cycles', 500, 1, 5000)],
  (target, { cycles }) => {
    const output = panel(target, 'Memory readout');
    const host = target.ownerDocument.createElement('div');
    target.append(host);
    button(target, 'Run mount loop', () => {
      const view = mountDivider(host, { items: ['A', 'B'] });
      for (let at = 0; at < Number(cycles); at += 1) {
        view.remove();
        host.append(view);
      }
      view.destroy();
      output.value = `${Number(cycles)} cycles, shared observers left: ${dividerSharedObserverCount()}, connected: ${view.isConnected}`;
    });
  },
  '<war-divider label="Section"></war-divider>\n<script>document.querySelector("war-divider").destroy();</script>',
);
