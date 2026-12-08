import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F01',
  'Design tokens',
  'CSS variables restyle the panel live.',
  {
    attributes: [
      ['content', 'Tokens'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      for (const token of ['primary', 'success', 'danger'])
        button(token, () => {
          pop.style.setProperty(
            '--war-popover-border-color',
            `var(--war-color-${token})`,
          );
          void pop.show();
        });
    },
    code: "for (const token of ['primary', 'success', 'danger'])\n  button(token, () => { pop.style.setProperty('--war-popover-border-color', `var(--war-color-${token})`); void pop.show(); });",
  },
);
