import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F07',
  'Server-side rendering and hydration',
  'Server markup upgrades on the client and matches.',
  {
    attributes: [['label', 'Hydration']],
    setup: ({ s, stage, log, button, el }) => {
      const tag = `acme${Math.random().toString(36).slice(2, 7)}-range-slider`;
      const server = el('div');
      server.innerHTML = `<${tag} label="From the server" value="25,75"></${tag}>`;
      stage.append(server);
      button('Hydrate', () => {
        const Base = s.constructor as CustomElementConstructor;
        if (!customElements.get(tag))
          customElements.define(tag, class extends Base {});
        log(`upgraded: ${server.firstElementChild!.shadowRoot !== null}`);
      });
    },
    code: 'const tag = `acme${Math.random().toString(36).slice(2, 7)}-range-slider`;\nconst server = el(\'div\');\nserver.innerHTML = `<${tag} label="From the server" value="25,75"></${tag}>`;\nstage.append(server);\nbutton(\'Hydrate\', () => { const Base = s.constructor as CustomElementConstructor; if (!customElements.get(tag)) customElements.define(tag, class extends Base {}); log(`upgraded: ${server.firstElementChild!.shadowRoot !== null}`); });',
  },
);
