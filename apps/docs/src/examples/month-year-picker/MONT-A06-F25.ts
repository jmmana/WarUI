import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';
import type { WarMonthYearPickerConstraintSource } from '@warlockcode/warui';
import { renderCheckbox } from '../../lib/month-year-picker-controls.js';
export default warMonthYearPickerExample(
  'MONT-A06-F25',
  'Constraint precedence',
  'Disabled outranks read-only, and reasonPrecedence orders the reasons that explain it.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.inline = true;
      let order: WarMonthYearPickerConstraintSource[] = ['minMax', 'blackout', 'callback', 'readOnly'];
      const sync = (): void => {
        s.reasonPrecedence = [...order];
        const state = s.getPeriodState('2025-03');
        log(`order ${order.join(' > ')}`);
        log(`2025-03 disabled=${state.disabled} readOnly=${state.readOnly} winningReason=${state.winningReason}`);
      };
      renderCheckbox(demo, 'min 2025-04', true, (checked) => {
        s.min = checked ? '2025-04' : (null as unknown as string);
        queueMicrotask(sync);
      });
      renderCheckbox(demo, 'blackout March', true, (checked) => {
        s.blackoutPeriods = checked ? ['2025-03'] : [];
        queueMicrotask(sync);
      });
      renderCheckbox(demo, 'read-only March', true, (checked) => {
        s.readOnlyPeriods = checked ? ['2025-03'] : [];
        queueMicrotask(sync);
      });
      demo.button('Move last reason first', () => {
        order = [order.at(-1)!, ...order.slice(0, -1)];
        sync();
      });
    },
    code: `// default: invalidConfig, minMax, pastFuture, yearDisabled, blackout, callback, readOnly
picker.reasonPrecedence = ['blackout', 'minMax'];
picker.getPeriodState('2025-03'); // { disabled, readOnly, state, reasons, winningReason }`,
  },
);
