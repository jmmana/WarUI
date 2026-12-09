import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F01',
  'Top-level items and panels',
  'Shows a bar of top-level items where each can open a large panel, a plain link or both, with an active page marker. Items come from markup or data.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      for (const item of s.model)
        button(item.label as string, () => {
          s.toggle(item.id);
          log(
            JSON.stringify({
              open: s.value,
              panel: Boolean(s.shadowRoot!.querySelector('.panel')),
            }),
          );
        });
    },
    code: "await s.updateComplete;\nfor (const item of s.model) button(item.label as string, () => { s.toggle(item.id); log(JSON.stringify({ open: s.value, panel: Boolean(s.shadowRoot!.querySelector('.panel')) })); });",
  },
);
