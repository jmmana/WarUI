import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A10-F04',
  'Angular component with router',
  'Navigation events feed the Angular router and keep the current link in sync.',
  {
    attributes: [['show-search', true]],
    setup: ({ bar, log }) => {
      bar.items = [
        { id: 'home', label: 'Home', href: '/home' },
        { id: 'docs', label: 'Docs', href: '/docs' },
        { id: 'pricing', label: 'Pricing', href: '/pricing' },
      ];
      let navigations = 0;
      bar.addEventListener('war-nav-select', (event) => {
        const { href } = (event as CustomEvent<{ href: string }>).detail;
        event.preventDefault();
        navigations += 1;
        bar.currentHref = href;
        log(`router.push(${href}) #${navigations}, no page reload`);
      });
    },
    code: "bar.items = [{ id: 'home', label: 'Home', href: '/home' }, { id: 'docs', label: 'Docs', href: '/docs' }, { id: 'pricing', label: 'Pricing', href: '/pricing' }];\nlet navigations = 0;\nbar.addEventListener('war-nav-select', (event) => {\n  const { href } = (event as CustomEvent<{ href: string }>).detail;\n  event.preventDefault();\n  navigations += 1;\n  bar.currentHref = href;\n  log(`router.push(${href}) #${navigations}, no page reload`);\n});",
  },
);
