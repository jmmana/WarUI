import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F07',
  'Server-side rendering and hydration',
  'Server-sent markup upgrades on the client and keeps its attributes.',
  {
    attributes: [['label', 'Hydration']],
    setup: ({ g, stage, log, button, el }) => {
      const tag = `acme${Math.random().toString(36).slice(2, 7)}-input-group`;
      const server = el('div');
      server.innerHTML = `<${tag} label="From the server" prefix="$" default-value="10"></${tag}>`;
      stage.append(server);
      button('Hydrate', () => {
        const Base = g.constructor as CustomElementConstructor;
        if (!customElements.get(tag))
          customElements.define(tag, class extends Base {});
        log(`upgraded: ${server.firstElementChild!.shadowRoot !== null}`);
      });
    },
    code: 'const tag = `acme${Math.random().toString(36).slice(2, 7)}-input-group`;\nconst server = el(\'div\');\nserver.innerHTML = `<${tag} label="From the server" prefix="$" default-value="10"></${tag}>`;\nstage.append(server);\nbutton(\'Hydrate\', () => { const Base = g.constructor as CustomElementConstructor; if (!customElements.get(tag)) customElements.define(tag, class extends Base {}); log(`upgraded: ${server.firstElementChild!.shadowRoot !== null}`); });',
  },
);
