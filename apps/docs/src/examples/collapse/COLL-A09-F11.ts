import {
  reliabilityExample,
  native,
  panel,
  slider,
} from '../../lib/collapse-reliability-example.js';

export default reliabilityExample(
  'COLL-A09-F11',
  'Deterministic output and fake time',
  'Move a fake clock forward. The hover delay fires exactly at its time and the output never changes between runs.',
  [slider('time', 'Clock position (ms)', 0, 0, 1000)],
  async (target, { time }) => {
    const { createFakeClock } =
      await import('@warlockcode/warui/components/collapse/reliability');
    const clock = createFakeClock();
    const view = await native(target);
    view.trigger = 'hover';
    view.enterDelay = 500;
    view.clock = clock;
    view.fixedLocale = 'en';
    view.dispatchEvent(
      new PointerEvent('pointerenter', { pointerType: 'mouse' }),
    );
    clock.tick(Number(time));
    await view.updateComplete;
    panel(target, 'Result').value =
      `At ${Number(time)} ms the panel is ${view.open ? 'open' : 'closed'} (locale ${String(view.getState().locale)})`;
  },
  'panel.clock = createFakeClock();\npanel.fixedLocale = "en";\npanel.clock.tick(500);',
);
