import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F04',
  title: 'Typed custom renderer context',
  description:
    'The render function gets a typed context with data, timing and controls.',
  expectedBehavior:
    'The rendered content reads typed data and shows the time left; the button runs dismiss().',

  code: "toast<{ name: string }>('Hi', { data: { name: 'Ana' }, render: (ctx) => ctx.data.name });",
  run({ toast, button }) {
    button('Show', () =>
      toast('Context', {
        data: { name: 'Ana' },
        render: (ctx) => {
          const data = ctx.data as { name: string };
          const root = document.createElement('div');
          const text = document.createElement('span');
          text.textContent = `Hello ${data.name}: ${Math.round(ctx.remainingMs / 1000)}s left, paused=${ctx.paused}`;
          const close = document.createElement('button');
          close.textContent = 'dismiss()';
          close.addEventListener('click', () => ctx.dismiss());
          root.append(text, close);
          return root;
        },
      }),
    );
  },
});
