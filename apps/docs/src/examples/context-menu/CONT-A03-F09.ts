import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A03-F09',
  'Safe-area insets for notched devices',
  'Safe-area padding keeps the menu clear of a notch or home indicator; --war-safe-area-* custom properties simulate a device.',
  {
    attributes: [
      ['safe-area', ''],
      ['safe-area-padding', '4'],
    ],
    setup: ({ menu, area, stage, el, button, log }) => {
      menu.style.setProperty('--war-safe-area-bottom', '34px');
      const toggle = button('safeArea: on', () => {
        menu.safeArea = !menu.safeArea;
        toggle.textContent = `safeArea: ${menu.safeArea ? 'on' : 'off'}`;
      });
      button('open at the bottom edge', () => {
        const y = window.innerHeight - 2;
        void menu.openAt(40, y).then(() =>
          setTimeout(() => {
            const panel =
              menu.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
            const gap =
              window.innerHeight - panel.getBoundingClientRect().bottom;
            log(
              `gap to the bottom edge: ${gap.toFixed(0)} px (inset 34 px, safeArea ${menu.safeArea})`,
            );
          }, 80),
        );
      });
    },
    code: "menu.safeArea = true; // env(safe-area-inset-*) plus safeAreaPadding\\nmenu.style.setProperty('--war-safe-area-bottom', '34px'); // simulate a home indicator",
  },
);
