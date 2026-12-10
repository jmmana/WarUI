import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F02',
  'Permission and role based items',
  'Shows, hides or disables items by user role or feature flag, with an optional explanation for disabled ones, as the host provides the rules. Hidden items are removed from navigation completely.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const roles of [[], ['admin']])
        button(`roles: ${roles.join(',') || 'none'}`, async () => {
          s.userRoles = roles;
          s.open('products');
          await s.updateComplete;
          log(
            `${roles.join(',') || 'none'}: ${[...s.shadowRoot!.querySelectorAll('.panel .link')].map((l) => l.textContent?.trim().split(' ')[0]).join(', ')}`,
          );
        });
    },
    code: "for (const roles of [[], ['admin']]) button(`roles: ${roles.join(',') || 'none'}`, async () => { s.userRoles = roles; s.open('products'); await s.updateComplete; log(`${roles.join(',') || 'none'}: ${[...s.shadowRoot!.querySelectorAll('.panel .link')].map((l) => l.textContent?.trim().split(' ')[0]).join(', ')}`); });",
  },
);
