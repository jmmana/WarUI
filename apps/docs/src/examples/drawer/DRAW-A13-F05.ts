import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F05',
  title: 'Svelte 5 adapter with bind:open',
  description:
    'The Svelte adapter offers a WarDrawer component using runes and $bindable for bind:open. Snippets are used for the header and footer. It compiles to minimal code and integrates with SvelteKit.',
  expected:
    'bind:open stays synchronized in both directions. Snippets render inside the drawer regions.',
});
