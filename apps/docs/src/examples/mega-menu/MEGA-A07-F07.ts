import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F07',
  'Pointer-free alternatives',
  'Provides a keyboard or button alternative for every pointer-only action, such as drag, hover or long press, with spoken steps for multi-step actions. Nothing requires precise pointing.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Do it without a pointer', () => {
        s.toggle(s.value === 'products' ? 'solutions' : 'products');
        log('done with a method call, no pointer needed');
      });
      button('Keys that replace the pointer', () =>
        log(
          Object.entries(s.keys)
            .map(([k, v]) => `${k}: ${v}`)
            .join('; '),
        ),
      );
    },
    code: "button('Do it without a pointer', () => { s.toggle(s.value === 'products' ? 'solutions' : 'products'); log('done with a method call, no pointer needed'); });\nbutton('Keys that replace the pointer', () => log(Object.entries(s.keys).map(([k, v]) => `${k}: ${v}`).join('; ')));",
  },
);
