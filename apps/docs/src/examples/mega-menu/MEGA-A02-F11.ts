import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A02-F11',
  'Programmatic open and close',
  'Opens, closes and toggles panels from code by item, with events and promises that resolve after animation, safe before mount. Events carry the cause.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-menu-open', (e) =>
        log(
          'war-menu-open ' + JSON.stringify((e as CustomEvent<object>).detail),
        ),
      );
      s.addEventListener('war-menu-close', (e) =>
        log(
          'war-menu-close ' + JSON.stringify((e as CustomEvent<object>).detail),
        ),
      );
      button('open("docs")', () => {
        s.open('docs');
      });
      button('toggle("products")', () => {
        s.toggle('products');
      });
      button('closePanel()', () => {
        s.closePanel();
      });
      button('Cancel the next open', () => {
        s.addEventListener('war-before-open', (e) => e.preventDefault(), {
          once: true,
        });
        log('open("docs") returned ' + s.open('docs'));
      });
    },
    code: "s.addEventListener('war-menu-open', (e) => log('war-menu-open ' + JSON.stringify((e as CustomEvent<object>).detail)));\ns.addEventListener('war-menu-close', (e) => log('war-menu-close ' + JSON.stringify((e as CustomEvent<object>).detail)));\nbutton('open(\"docs\")', () => { s.open('docs'); });\nbutton('toggle(\"products\")', () => { s.toggle('products'); });\nbutton('closePanel()', () => { s.closePanel(); });\nbutton('Cancel the next open', () => { s.addEventListener('war-before-open', (e) => e.preventDefault(), { once: true }); log('open(\"docs\") returned ' + s.open('docs')); });",
  },
);
