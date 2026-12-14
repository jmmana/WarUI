import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';
import { createColorPickerState } from '@warlockcode/warui';

export default colorpickerExample({
  id: 'COLO-A10-F18',
  title: 'Headless hooks for custom UIs',
  expected:
    'A toolbar-style picker built only from the hooks works with pointer and keyboard; the inspector shows the live HSVA value.',
  controls: [
    choice('axis', 'slider channel', 'hue', ['hue', 'alpha', 'lightness']),
    choice('format', 'format', 'hex', ['hex', 'rgb', 'hsl']),
  ],
  setup(e, v, log) {
    e.panels = ['hue'];
    const doc = e.ownerDocument;
    const state = createColorPickerState({ h: 200, s: 60, v: 80 });
    const bar = doc.createElement('div');
    const render = () => {
      const s = state.state;
      const slider = state.getThumbProps(
        v.axis as 'hue' | 'alpha' | 'lightness',
      );
      const input = state.getInputProps(v.format as 'hex' | 'rgb' | 'hsl');
      bar.replaceChildren();
      const track = doc.createElement('div');
      track.setAttribute('role', 'slider');
      track.tabIndex = 0;
      track.textContent = `${String(v.axis)}: ${String(slider['aria-valuenow'])}`;
      track.addEventListener('keydown', (ev) =>
        (slider.onKeyDown as (k: KeyboardEvent) => void)(ev),
      );
      track.addEventListener('pointerdown', (ev) =>
        (slider.onPointerDown as (p: PointerEvent) => void)(ev),
      );
      const field = doc.createElement('input');
      field.value = String(input.value);
      field.addEventListener('change', () =>
        state.actions.setText(field.value),
      );
      bar.append(track, field);
      log(
        `h=${Math.round(s.h)} s=${Math.round(s.s)} v=${Math.round(s.v)} a=${s.a} ${s.hex}`,
      );
    };
    state.subscribe(render);
    render();
    e.after(bar);
  },
});
