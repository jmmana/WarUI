import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F06',
  title: 'Safe custom templates via node-returning render functions',
  description: 'Render functions return nodes or text, never HTML strings.',
  expectedBehavior:
    'The string result shows as literal text. A built node renders as structure with no parsing.',

  code: "toast('x', { render: () => '<img onerror=alert(1)>' }); // literal text",
  run({ toast, button }) {
    button('String result', () =>
      toast('x', { render: () => '<img src=x onerror=alert(1)>' }),
    );
    button('Node result', () =>
      toast('x', {
        render: () => {
          const b = document.createElement('b');
          b.textContent = 'Built with createElement';
          return b;
        },
      }),
    );
  },
});
