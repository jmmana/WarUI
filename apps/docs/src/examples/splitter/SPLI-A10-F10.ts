import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F10',
  'Portals and micro-frontends',
  'registerAs() defines the element under another prefix, and moving it keeps its layout.',
  {
    setup: ({ s, stage, log, button, el }) => {
      button('Register shop-splitter', async () => {
        const { WarSplitter } = await import('@warlockcode/warui');
        const tag = customElements.get('shop-splitter')
          ? 'shop-splitter'
          : WarSplitter.registerAs('shop');
        const other = el(tag);
        other.append(el('div', 'Scoped A'), el('div', 'Scoped B'));
        stage.append(other);
        log(`defined <${tag}>`);
      });
      button('Move to a portal', async () => {
        s.nudge(0, 60);
        const portal = el('div');
        stage.append(portal);
        portal.append(s);
        await s.updateComplete;
        log(s.getState().pixels.join('|'));
      });
    },
    code: "button('Register shop-splitter', async () => { const { WarSplitter } = await import('@warlockcode/warui'); const tag = customElements.get('shop-splitter') ? 'shop-splitter' : WarSplitter.registerAs('shop'); const other = el(tag); other.append(el('div', 'Scoped A'), el('div', 'Scoped B')); stage.append(other); log(`defined <${tag}>`); });\nbutton('Move to a portal', async () => { s.nudge(0, 60); const portal = el('div'); stage.append(portal); portal.append(s); await s.updateComplete; log(s.getState().pixels.join('|')); });",
  },
);
