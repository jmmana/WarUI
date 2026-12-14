import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F13',
  title: 'Modal display mode with apply/cancel',
  expected:
    'In confirm mode, picking emits draftChange only and the trigger keeps the original color. Apply emits valueChange and closes; Cancel or Escape discards the draft. In live mode the modal behaves like the popover.',
  controls: [
    choice('commitMode', 'Commit mode', 'confirm', ['live', 'confirm']),
    { name: 'apply', label: 'Apply label', type: 'text', default: 'Apply' },
    { name: 'cancel', label: 'Cancel label', type: 'text', default: 'Cancel' },
  ],
  setup(e, v, log) {
    e.displayMode = 'modal';
    e.commitMode = v.commitMode === 'live' ? 'live' : 'confirm';
    e.applyLabel = String(v.apply);
    e.cancelLabel = String(v.cancel);
    for (const name of ['draftChange', 'valueChange', 'openChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
  },
});
