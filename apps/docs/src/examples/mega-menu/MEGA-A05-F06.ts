import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F06',
  'Promotions and scheduled content',
  'Shows or hides featured blocks by date range, audience or rule, with a preview of any date, so campaigns switch without a deployment. Rules are plain data.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const at = (iso: string) => {
        s.now = () => Date.parse(iso);
      };
      s.items = s.items.map((i) =>
        i.id === 'products'
          ? {
              ...i,
              featured: {
                title: 'Spring sale',
                text: 'Until the end of April',
                href: '/sale',
                from: '2027-03-01',
                until: '2027-04-30',
              },
            }
          : i,
      );
      for (const d of ['2027-02-15', '2027-03-15', '2027-05-15'])
        button(`Clock: ${d}`, async () => {
          at(d);
          s.closeAll();
          s.open('products');
          await s.updateComplete;
          log(
            `${d}: promo ${s.shadowRoot!.querySelector('.featured') ? 'shown' : 'hidden'}`,
          );
        });
    },
    code: "const at = (iso: string) => { s.now = () => Date.parse(iso); };\ns.items = s.items.map((i) => i.id === 'products' ? { ...i, featured: { title: 'Spring sale', text: 'Until the end of April', href: '/sale', from: '2027-03-01', until: '2027-04-30' } } : i);\nfor (const d of ['2027-02-15', '2027-03-15', '2027-05-15']) button(`Clock: ${d}`, async () => { at(d); s.closeAll(); s.open('products'); await s.updateComplete; log(`${d}: promo ${s.shadowRoot!.querySelector('.featured') ? 'shown' : 'hidden'}`); });",
  },
);
