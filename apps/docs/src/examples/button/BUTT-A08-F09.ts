import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A08-F09',
  title: 'Menu button',
  description: 'has-popup, expanded and controls wire the button to its menu.',
  expectedBehavior: 'Arrow keys open the menu and Escape returns focus.',
  label: 'Options',
  attributes: [
    ['caret', true],
    ['has-popup', 'menu'],
    ['expanded', 'false'],
    ['controls', 'butt-a08-menu'],
  ],
  setup(element, log) {
    const menu = element.ownerDocument.createElement('div');
    menu.id = 'butt-a08-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    for (const label of ['Rename', 'Duplicate']) {
      const item = element.ownerDocument.createElement('button');
      item.setAttribute('role', 'menuitem');
      item.textContent = label;
      menu.append(item);
    }
    element.addEventListener('war-click', () => {
      menu.hidden = !menu.hidden;
      element.setAttribute('expanded', String(!menu.hidden));
      log(menu.hidden ? 'closed' : 'open');
    });
    queueMicrotask(() => element.after(menu));
  },
});
