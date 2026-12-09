import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F11',
  'Brand and white-label theming',
  'Supports complete white-labelling by allowing a host application to replace the entire token set with a brand-specific set, including logos and empty-state illustrations if they are part of the compon',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      button('Brand: teal', () => {
        s.brand = '#0d9488';
      });
      button('Brand: orange + token overrides', () => {
        s.brand = '#ea580c';
        s.applyBrandTokens({
          'item-radius': '14px',
          'item-shadow': '0 2px 8px rgb(234 88 12 / 0.3)',
        });
      });
      button('Reset', () => {
        s.brand = '';
      });
    },
    code: "await s.updateComplete;\nbutton('Brand: teal', () => { s.brand = '#0d9488'; });\nbutton('Brand: orange + token overrides', () => { s.brand = '#ea580c'; s.applyBrandTokens({ 'item-radius': '14px', 'item-shadow': '0 2px 8px rgb(234 88 12 / 0.3)' }); });\nbutton('Reset', () => { s.brand = ''; });",
  },
);
