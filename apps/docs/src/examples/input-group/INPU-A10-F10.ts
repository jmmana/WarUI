import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F10',
  'Portals and micro-frontends',
  'A second copy registers under another prefix and works on its own.',
  {
    attributes: [['label', 'war- copy']],
    setup: ({ g, stage, log, el }) => {
      const Base = g.constructor as CustomElementConstructor;
      if (!customElements.get('acme-input-group'))
        customElements.define('acme-input-group', class extends Base {});
      const other = el('acme-input-group', '', {
        label: 'acme- copy in a portal container',
      });
      stage.append(other);
      other.addEventListener('war-change', () => log('acme copy changed'));
    },
    code: "const Base = g.constructor as CustomElementConstructor;\nif (!customElements.get('acme-input-group')) customElements.define('acme-input-group', class extends Base {});\nconst other = el('acme-input-group', '', { label: 'acme- copy in a portal container' });\nstage.append(other);\nother.addEventListener('war-change', () => log('acme copy changed'));",
  },
);
