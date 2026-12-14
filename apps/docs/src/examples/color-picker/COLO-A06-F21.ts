import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A06-F21',
  title: 'Undo, redo and controlled gradient state',
  expected:
    'Each drag is one undo entry and Ctrl or Cmd+Z restores a deleted stop. In controlled mode edits emit gradientChange and apply only when the value echoes back.',
  controls: [
    numberControl('limit', 'historyLimit', 20, 0, 100),
    check('controlled', 'controlled', false),
  ],
  setup(e, v, log, button) {
    e.panels = ['gradient'];
    e.mode = 'gradient';
    e.showHistory = true;
    e.stops = [
      { color: { h: 195, s: 100, v: 100 }, position: 0 },
      { color: { h: 265, s: 80, v: 100 }, position: 50 },
      { color: { h: 28, s: 90, v: 100 }, position: 100 },
    ];
    e.historyLimit = Number(v.limit);
    e.controlled = Boolean(v.controlled);
    e.addEventListener('gradientChange', (event) => {
      const detail = (event as CustomEvent<{ css: string }>).detail;
      log(`gradientChange ${detail.css}`);
      if (e.controlled) e.value = detail.css;
    });
    e.addEventListener('historyChange', (event) =>
      log(`historyChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    button('Set from outside', () => {
      e.value = `linear-gradient(90deg, hsl(0, 100%, 50%), hsl(240, 100%, 50%))`;
    });
  },
});
