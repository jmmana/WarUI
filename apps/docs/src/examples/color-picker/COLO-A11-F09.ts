import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F09',
  title: 'Drag lifecycle events and cancel/revert',
  expected:
    'Start, move and end appear with pointer type and channel; Escape fires cancel and reverts; the commit count grows only on release.',
  controls: [
    check('revert', 'revertOnCancel', true),
    check('moves', 'log onDragMove'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.revertOnCancel = Boolean(v.revert);
    const lines: string[] = [];
    const add =
      (name: string) => (d: { pointerType: string; channel: string }) => {
        if (name !== 'move' || v.moves)
          lines.push(`${name} ${d.pointerType}/${d.channel}`);
        log(lines.slice(-6).join('\n'));
      };
    e.onDragStart = add('start');
    e.onDragMove = add('move');
    e.onDragEnd = add('end');
    e.onDragCancel = add('cancel');
    e.onValueCommit = add('commit');
  },
});
