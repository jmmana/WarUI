import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F06',
  'Ergonomic test driver',
  'createResizableBoxDriver reads and changes the size and resets it, without pointer simulation.',
  {
    setup: ({ s, log, button }) => {
      button('Run driver suite', async () => {
        const { createResizableBoxDriver } = await import('@warlockcode/warui');
        const driver = createResizableBoxDriver(s);
        const before = driver.getDimensions();
        log(`start ${before.width} x ${before.height}`);
        const grown = await driver.resizeBy(80, 40);
        log(`resizeBy(80, 40) -> ${grown.width} x ${grown.height}`);
        await driver.reset();
        const after = driver.getDimensions();
        log(
          `reset -> ${after.width} x ${after.height}: ${after.width === before.width ? 'pass' : 'fail'}`,
        );
      });
    },
    code: 'const box = createResizableBoxDriver(element);\nawait box.resizeBy(80, 0);\nawait box.reset();',
  },
);
