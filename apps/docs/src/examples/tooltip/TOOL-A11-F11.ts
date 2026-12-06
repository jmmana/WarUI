import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F11',
    title: 'Deterministic output and fake time',
    description:
      'A clock object replaces timers, frames and timestamps, and fixed-locale pins number, date and message output regardless of the page language or time zone. Intl differs slightly between engines; use fixed-locale and compare against the same engine.',
    expectedBehavior:
      'Advance the clock. The open delay elapses exactly at 300 ms and the formatted value is identical on every machine.',
    controls: [numeric('time', 'Advance by (ms)', 100, 0, 1000)],
    render(target, { time }) {
      const { button, tip, output } = demo(target);
      let now = 0;
      const timers = new Map<number, { at: number; run: () => void }>();
      let id = 0;
      const clock = {
        now: () => now,
        setTimeout: (run: () => void, delay: number) => {
          timers.set(++id, { at: now + delay, run });
          return id;
        },
        clearTimeout: (handle: unknown) => void timers.delete(handle as number),
      };
      const trigger = button('Revenue');
      const tooltip = tip(trigger, {
        clock,
        openDelay: 300,
        content: '',
        value: 1234.5,
        fixedLocale: 'de-DE',
        unit: 'EUR',
      });
      const info = output('Clock 0 ms, closed');
      trigger.addEventListener('pointerenter', () => setTimeout(update));
      function update() {
        info.textContent = `Clock ${now} ms, ${tooltip.getState().open ? 'open' : 'closed'}, text "${tooltip.getState().content}"`;
      }
      target.append(
        button('Advance clock', () => {
          now += Number(time);
          for (const [key, timer] of [...timers])
            if (timer.at <= now) {
              timers.delete(key);
              timer.run();
            }
          setTimeout(update, 20);
        }),
      );
      trigger.dispatchEvent(
        new PointerEvent('pointerenter', {
          pointerType: 'mouse',
          composed: true,
        }),
      );
    },
  },
  '<button type="button">Revenue</button>',
  [
    ['fixed-locale', 'de-DE'],
    ['open-delay', '300'],
  ],
  'tip.clock = { now: () => t, setTimeout: (fn, ms) => queue.add(fn, ms), clearTimeout: (h) => queue.remove(h) };',
);
