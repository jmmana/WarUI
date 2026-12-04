import {
  button,
  mountDivider,
  panel,
  reliabilityExample,
  slider,
} from '../../lib/divider-reliability-example.js';
import { createDividerFakeClock } from '@warlockcode/warui';

export default reliabilityExample(
  'DIVI-A09-F11',
  'Deterministic output and fake time',
  'Move a fake clock forward. The announcement is delivered exactly when the delay passes, and a fixed locale gives the same output everywhere.',
  'clock / fixedLocale',
  'Behaviour is the same in reduced-motion mode because no timing depends on animation.',
  [slider('time', 'Advance (ms)', 150, 0, 500)],
  (target, { time }) => {
    const clock = createDividerFakeClock();
    const view = mountDivider(target, { clock, fixedLocale: 'en' });
    const output = panel(target, 'Clock');
    view.announce('Saved');
    const show = () =>
      (output.value = `time ${clock.now()} ms, pending timers ${clock.pending()}, locale ${String(view.getState().locale)}`);
    show();
    button(target, 'Advance clock', () => {
      clock.tick(Number(time));
      show();
    });
  },
  '<war-divider label="Section" fixed-locale="en"></war-divider>\n<script>d.clock = fakeClock; d.announce("Saved"); fakeClock.tick(150);</script>',
);
