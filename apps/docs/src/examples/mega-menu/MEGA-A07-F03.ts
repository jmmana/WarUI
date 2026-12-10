import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F03',
  'Focus management',
  'Keeps focus predictable when the WarMegaMenu gains focus, changes menu panels or opens popups, and never leaves it on a removed element. Focus rings are always visible.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Focus the element', () => {
        s.focus();
        log(
          'focus on: ' +
            (s.ownerDocument.activeElement?.textContent?.trim().slice(0, 30) ??
              'nothing'),
        );
      });
      button('Focus is visible', () =>
        log(
          'focus ring: ' + (s.matches(':focus-within') ? 'inside' : 'outside'),
        ),
      );
    },
    code: "button('Focus the element', () => { s.focus(); log('focus on: ' + (s.ownerDocument.activeElement?.textContent?.trim().slice(0, 30) ?? 'nothing')); });\nbutton('Focus is visible', () => log('focus ring: ' + (s.matches(':focus-within') ? 'inside' : 'outside')));",
  },
);
