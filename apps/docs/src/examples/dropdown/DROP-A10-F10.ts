import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F10',
  'Portals and micro-frontends',
  'A copy under another tag works next to the first.',
  {
    setup: ({ drop, stage, doc }) => {
      const view = doc.defaultView!;
      const Base = drop.constructor as CustomElementConstructor;
      if (!view.customElements.get('acme-dropdown'))
        view.customElements.define('acme-dropdown', class extends Base {});
      const acme = doc.createElement('acme-dropdown') as typeof drop;
      acme.items = [{ id: 'x', label: 'From the other bundle' }];
      acme.placeholder = 'Acme';
      stage.append(acme);
    },
    code: "const view = doc.defaultView!;\nconst Base = drop.constructor as CustomElementConstructor;\nif (!view.customElements.get('acme-dropdown'))\n  view.customElements.define('acme-dropdown', class extends Base {});\nconst acme = doc.createElement('acme-dropdown') as typeof drop;\nacme.items = [{ id: 'x', label: 'From the other bundle' }];\nacme.placeholder = 'Acme';\nstage.append(acme);",
  },
);
