import { Controllable } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F03',
  title: 'React adapter: controlled and uncontrolled',
  expected:
    'Controlled mode always shows the prop; rejecting changes keeps the value; switching modes logs a warning.',
  controls: [
    check('controlled', 'controlled', true),
    check('reject', 'force-reject changes'),
  ],
  setup(e, v, log, button) {
    const state = new Controllable(
      v.controlled
        ? { value: '#336699', onChange: (x) => log(`parent saw ${x}`) }
        : { defaultValue: '#336699', onChange: (x) => log(`parent saw ${x}`) },
      (m) => log(m),
    );
    e.addEventListener('valueChange', () => {
      state.propose(e.currentValue);
      if (v.reject && state.isControlled)
        (e as unknown as { setValue(x: string, o: object): void }).setValue(
          state.value ?? '#336699',
          { emit: false },
        );
      log(`rendered ${state.value ?? ''}`);
    });
    button('Reset via ref', () =>
      (e as unknown as { setValue(x: string, o: object): void }).setValue(
        '#336699',
        { emit: false },
      ),
    );
    button('Switch mode', () =>
      state.update(
        state.isControlled ? { defaultValue: '#336699' } : { value: '#336699' },
      ),
    );
  },
});
