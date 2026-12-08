import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F08',
  'Scoped custom element registration',
  'A copy under another tag.',
  {
    setup: ({ menu, stage, doc, el }) => {
      const view = doc.defaultView!;
      const Base = menu.constructor as CustomElementConstructor;
      if (!view.customElements.get('acme-context-menu'))
        view.customElements.define('acme-context-menu', class extends Base {});
      const acme = doc.createElement('acme-context-menu') as typeof menu;
      acme.items = [{ id: 'x', label: 'Acme action' }];
      acme.append(
        el('div', 'Right click the other bundle', {
          slot: 'trigger',
          style: 'padding:1rem;border:1px dotted',
        }),
      );
      stage.append(acme);
    },
    code: "const view = doc.defaultView!;\nconst Base = menu.constructor as CustomElementConstructor;\nif (!view.customElements.get('acme-context-menu'))\n  view.customElements.define('acme-context-menu', class extends Base {});\nconst acme = doc.createElement('acme-context-menu') as typeof menu;\nacme.items = [{ id: 'x', label: 'Acme action' }];\nacme.append(el('div', 'Right click the other bundle', { slot: 'trigger', style: 'padding:1rem;border:1px dotted' }));\nstage.append(acme);",
  },
);
