import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';
import type { WarComboBoxMiddleware } from '@warlockcode/warui';

const pinFavorites: WarComboBoxMiddleware = (ctx, next) => {
  next();
  if (ctx.operation === 'filter')
    ctx.result = [...(ctx.result as { label: string }[])].sort(
      (a, b) => Number(b.label === 'Date') - Number(a.label === 'Date'),
    );
};
const blockProfanity: WarComboBoxMiddleware = (ctx, next) => {
  if (
    ctx.operation === 'select' &&
    (ctx.input as { label: string }).label === 'Cherry'
  )
    return;
  next();
};

export default warComboBoxExample(
  'COMB-A12-F17',
  'Middleware Pipeline',
  'Middleware wrap filter, select, open and create as an ordered (ctx, next) chain. pinFavorites moves Date to the top and blockProfanity refuses Cherry without calling next.',
  [],
  {
    options: ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'],
    controls: [
      check('pin', 'pinFavorites', true),
      check('audit', 'auditLog', true),
      check('block', 'blockProfanity', true),
    ],
    setup: (box, values) => {
      box.devtools = true;
      const audit: WarComboBoxMiddleware = (ctx, next) => {
        next();
        box.title = `${ctx.operation}${ctx.stopped ? ' (stopped)' : ''}`;
      };
      box.middleware = [
        ...(values.pin === false ? [] : [pinFavorites]),
        ...(values.audit === false ? [] : [audit]),
        ...(values.block === false ? [] : [blockProfanity]),
      ];
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-debug'], (b) =>
        b.inspect().middleware.slice(-3),
      ),
  },
);
