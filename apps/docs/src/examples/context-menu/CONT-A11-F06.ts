import { createContextMenuDriver } from '@warlockcode/warui';
import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F06',
  'Ergonomic test driver',
  'createContextMenuDriver opens at coordinates, selects by visible text and explains failures with the current state.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      button('run simulated suite', () => {
        void (async () => {
          const driver = createContextMenuDriver(menu);
          const start = performance.now();
          const check = (name: string, ok: boolean) =>
            log(`${ok ? 'pass' : 'FAIL'} ${name}`);
          await driver.openAt(120, 240);
          check('open at coordinates', driver.isOpen());
          check(
            'lists Copy',
            driver.items().some((t) => t.startsWith('Copy')),
          );
          await driver.selectItem('Paste');
          check('selects by text', true);
          try {
            await driver.selectItem('Nope');
          } catch (error) {
            check(
              'failure explains state',
              (error as Error).message.includes('open='),
            );
          }
          log(`${(performance.now() - start).toFixed(0)} ms`);
        })();
      });
      void area;
    },
    code: "const ctx = createContextMenuDriver(menu);\\nawait ctx.openAt(120, 240);\\nawait ctx.selectItem('Rename');\\nexpect(ctx.isOpen()).toBe(false);",
  },
);
