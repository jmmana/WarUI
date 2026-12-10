import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A11-F06',
  'Lazy loading',
  'Menus are created the first time they are used, which keeps large bars cheap.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.lazyMenus = true;
      button('Count menus', () =>
        log(
          bar.shadowRoot?.querySelectorAll('war-context-menu').length +
            ' created',
        ),
      );
      button('Open View', () => void bar.arm('view', true));
      void stage;
    },
    code: "bar.lazyMenus = true;\nbutton('Count menus', () => log(bar.shadowRoot?.querySelectorAll('war-context-menu').length + ' created'));\nbutton('Open View', () => void bar.arm('view', true));",
  },
);
