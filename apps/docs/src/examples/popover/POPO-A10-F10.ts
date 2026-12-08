import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F10',
  'Portals and micro-frontends',
  'A second copy registered under another tag works next to the first.',
  {
    attributes: [['content', 'war-popover']],
    setup: ({ pop, stage, doc, el }) => {
      const view = doc.defaultView!;
      const Base = pop.constructor as CustomElementConstructor;
      if (!view.customElements.get('acme-popover'))
        view.customElements.define('acme-popover', class extends Base {});
      const acme = doc.createElement('acme-popover');
      acme.setAttribute('content', 'acme-popover');
      acme.append(el('button', 'Other bundle', { slot: 'trigger' }));
      stage.append(acme);
    },
    code: "const view = doc.defaultView!;\nconst Base = pop.constructor as CustomElementConstructor;\nif (!view.customElements.get('acme-popover'))\n  view.customElements.define('acme-popover', class extends Base {});\nconst acme = doc.createElement('acme-popover');\nacme.setAttribute('content', 'acme-popover');\nacme.append(el('button', 'Other bundle', { slot: 'trigger' }));\nstage.append(acme);",
  },
);
