import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F09',
  'Router and navigation integration',
  'Cancel war-navigate and route without a page load.',
  {
    attributes: [['selectable', true]],
    setup: ({ drop, log }) => {
      drop.items = [
        { id: 'home', label: 'Home', href: '/home' },
        { id: 'team', label: 'Team', href: '/team' },
      ];
      drop.addEventListener('war-navigate', (event) => {
        event.preventDefault();
        const { href } = (event as CustomEvent<{ href: string }>).detail;
        drop.value = href.slice(1);
        log(`router pushed ${href}`);
      });
    },
    code: "drop.items = [{ id: 'home', label: 'Home', href: '/home' }, { id: 'team', label: 'Team', href: '/team' }];\ndrop.addEventListener('war-navigate', (event) => {\n  event.preventDefault();\n  const { href } = (event as CustomEvent<{ href: string }>).detail;\n  drop.value = href.slice(1);\n  log(`router pushed ${href}`);\n});",
  },
);
