import {
  reliabilityExample,
  native,
  panel,
} from '../../lib/collapse-reliability-example.js';
import { choice } from '../../lib/element-example.js';

export default reliabilityExample(
  'COLL-A09-F07',
  'Error boundaries and recovery',
  'Choose a fault and open the panel. An error state appears with a retry, and the last good content stays.',
  [
    choice('fault', 'Fault type', 'throw', [
      'throw',
      'reject',
      'invalid',
      'none',
    ]),
  ],
  async (target, { fault }) => {
    const view = await native(target);
    view.replaceChildren();
    let mode = String(fault);
    let calls = 0;
    view.contentProvider = async () => {
      calls += 1;
      if (mode === 'throw') throw new Error('The provider threw');
      if (mode === 'reject')
        return Promise.reject(new Error('The request was rejected'));
      if (mode === 'invalid') return 42 as unknown as string;
      return `Loaded content (call ${calls})`;
    };
    const output = panel(target, 'Error state');
    view.addEventListener('war-collapse-error', ({ detail }) => {
      output.value = `error: ${detail.message}`;
    });
    const fix = target.ownerDocument.createElement('button');
    fix.type = 'button';
    fix.textContent = 'Fix the fault';
    fix.onclick = () => {
      mode = 'none';
      void view
        .retry()
        .then((ok) => (output.value = ok ? 'recovered' : output.value));
    };
    target.append(fix);
  },
  'panel.contentProvider = async () => fetchContent();\npanel.addEventListener("war-collapse-error", (e) => report(e.detail));\nawait panel.retry();',
);
