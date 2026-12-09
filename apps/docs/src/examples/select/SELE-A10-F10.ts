import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F10',
  'Rendering inside clipping and transformed containers',
  'The panel lives in the top layer, so an overflow:hidden, transformed card does not cut it off.',
  {
    options: plain,
    actions: { Open: (e) => e.show() },
    state: (el) => {
      const card = el.parentElement;
      const panel = el.shadowRoot?.querySelector('[part=panel]');
      if (!card || !panel) return 'closed';
      const panelBottom = Math.round(panel.getBoundingClientRect().bottom);
      const cardBottom = Math.round(card.getBoundingClientRect().bottom);
      return `card bottom ${cardBottom}px, panel bottom ${panelBottom}px, clipped: ${panelBottom > cardBottom ? 'no' : 'yes'}`;
    },
    setup: (el, target) => {
      const card = target.ownerDocument.createElement('div');
      card.style.cssText =
        'height:5rem;overflow:hidden;transform:translateZ(0);border:1px dashed currentColor;padding:0.5rem';
      el.before(card);
      card.append(el);
    },
  },
);
