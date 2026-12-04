import {
  reliabilityExample,
  native,
  panel,
} from '../../lib/collapse-reliability-example.js';
import { choice } from '../../lib/element-example.js';

export default reliabilityExample(
  'COLL-A09-F10',
  'Test hooks and stable selectors',
  'Run an action. The state snapshot and the event log update, and parts carry stable test ids.',
  [choice('action', 'Action', 'toggle', ['toggle', 'disable', 'rename'])],
  async (target, { action }) => {
    const view = await native(target);
    view.testHooks = true;
    const snapshot = panel(target, 'State snapshot');
    const log = panel(target, 'Event log');
    const show = () => {
      snapshot.value = JSON.stringify(view.getState());
      log.value = view.eventLog.map((entry) => entry.name).join(', ');
    };
    view.addEventListener('war-toggle', show);
    const run = target.ownerDocument.createElement('button');
    run.type = 'button';
    run.textContent = 'Run action';
    run.onclick = () => {
      if (action === 'disable') view.disabled = !view.disabled;
      else if (action === 'rename') view.label = `Renamed ${Date.now() % 1000}`;
      else void view.toggle();
      void view.updateComplete.then(show);
    };
    target.append(run);
    await view.updateComplete;
    show();
  },
  '<war-collapse label="Details" test-hooks></war-collapse>\n<!-- page.getByTestId("collapse-trigger") -->',
);
