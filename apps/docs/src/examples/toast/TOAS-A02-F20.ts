import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F20',
  title: 'Fully custom (headless) toast',
  description:
    'Draw the whole toast yourself; WarToast keeps timing, swipe and announcements.',
  expectedBehavior:
    'The achievement card is your markup. It is still announced, pauses on hover and closes from its own button.',
  controls: [text('duration', 'Duration (ms)', '6000')],
  code: "toast('Achievement', { headless: true, render: (ctx) => card(ctx) });",
  run({ toast, button, values }) {
    button('Show achievement', () =>
      toast('Achievement unlocked', {
        headless: true,
        duration: Number(values.duration),
        render: (ctx) => {
          const root = document.createElement('div');
          for (const [key, value] of Object.entries(ctx.getRootProps()))
            root.setAttribute(key, value);
          const title = document.createElement('strong');
          title.textContent = `Achievement unlocked (${ctx.state})`;
          const close = document.createElement('button');
          close.textContent = 'Dismiss';
          for (const [key, value] of Object.entries(ctx.getCloseProps()))
            close.setAttribute(key, value);
          root.append(title, close);
          return root;
        },
      }),
    );
  },
});
