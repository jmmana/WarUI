import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F19',
  title: 'Rich render templates',
  description: 'Register a template once and reuse it with different data.',
  expectedBehavior:
    'The order template renders item count and total from the toast data, inside the standard frame.',

  code: "registerTemplate('order', (ctx) => `Order #${ctx.data.id}: ${ctx.data.items} items`);\ntoast('Order placed', { template: 'order', data: { id: 1042, items: 3 } });",
  run({ toast, button }) {
    button('Order template', async () => {
      const { registerTemplate } = await import('@warlockcode/warui');
      registerTemplate('order', (ctx) => {
        const data = ctx.data as { id: number; items: number; total: string };
        const box = document.createElement('div');
        const line = document.createElement('strong');
        line.id = ctx.titleId;
        line.textContent = `Order #${data.id}`;
        const detail = document.createElement('div');
        detail.textContent = `${data.items} items, total ${data.total}`;
        box.append(line, detail);
        return box;
      });
      toast('Order placed', {
        type: 'success',
        template: 'order',
        data: { id: 1042, items: 3, total: '$89.00' },
      });
    });
  },
});
