import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F13',
  'Slot templates',
  'header-<id>, actions-<id>, grip-<id>, placeholder and empty replace parts of the chrome. In a custom header, data-drag-handle drags the panel and data-title names it.',
  {
    attributes: { editable: '' },
    code: '<div slot="header-orders"><span data-drag-handle data-title>My orders</span></div>\n<span slot="grip-orders">+</span>\n<p slot="empty">Nothing here</p>',
    async setup({ s, doc, toggle, button }) {
      const node = (tag: string, text: string) => {
        const made = doc.createElement(tag);
        made.textContent = text;
        return made;
      };
      const slotted = (slot: string, on: boolean, content: HTMLElement) => {
        s.querySelector(`[slot="${slot}"]`)?.remove();
        if (!on) return;
        content.slot = slot;
        s.append(content);
      };
      toggle('Custom header', false, (on) => {
        const header = doc.createElement('div');
        const label = node('span', 'My orders');
        label.setAttribute('data-drag-handle', '');
        label.setAttribute('data-title', '');
        header.append(label);
        slotted('header-orders', on, header);
      });
      toggle('Custom grip', false, (on) =>
        slotted('grip-orders', on, node('span', '+')),
      );
      toggle('Custom drop preview', false, (on) =>
        slotted('placeholder', on, node('span', 'Drop here')),
      );
      slotted('empty', true, node('p', 'Nothing here'));
      const all = s.items;
      button('Clear all tiles', () => {
        s.items = s.items.length ? [] : all;
      });
    },
  },
);
