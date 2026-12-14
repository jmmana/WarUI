import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F03',
  'Tab icons',
  'A pane icon shows before the title, as a glyph or as an image URL; icons are decorative.',
  {
    setup: ({ s, log, button }) => {
      button('Toggle icons', () => {
        s.tabIcons = !s.tabIcons;
        log(`tabIcons: ${s.tabIcons}`);
      });
    },
    code: "button('Toggle icons', () => {\n  s.tabIcons = !s.tabIcons;\n  log(`tabIcons: ${s.tabIcons}`);\n});",
  },
);
