import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A03-F20',
  title: 'Custom action rendering slot',
  description:
    'Build your own action buttons and keep the built-in behaviour through helpers.',
  expectedBehavior:
    'Both custom buttons run the action, close the toast and keep their shortcut key.',

  code: "toast('File ready', { actions, renderActions: (ctx, helpers) => buttons(helpers) });",
  run({ toast, button, log }) {
    button('Show toast', () =>
      toast('File ready', {
        duration: 10000,
        actions: [
          { id: 'pin', label: 'Pin', key: 'p', onClick: () => log('pin ran') },
          {
            id: 'open',
            label: 'Open',
            key: 'o',
            onClick: () => log('open ran'),
          },
        ],
        renderActions: (_ctx, helpers) => {
          const row = document.createElement('span');
          for (const [id, label] of [
            ['pin', 'Pin'],
            ['open', 'Open'],
          ] as const) {
            const control = document.createElement('button');
            control.textContent = label;
            for (const [key, value] of Object.entries(
              helpers.getActionProps(id),
            ))
              control.setAttribute(key, value);
            helpers.bindAction(control, id);
            row.append(control);
          }
          return row;
        },
      }),
    );
  },
});
