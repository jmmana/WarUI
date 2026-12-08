import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F11',
  title: 'Menu trigger button',
  description: 'has-popup, expanded and controls wire the button to a menu.',
  expectedBehavior:
    'Activation or ArrowDown opens the menu; Escape returns focus.',
  markup: `<war-button has-popup="menu" controls="actions-menu">Actions</war-button>
<div id="actions-menu" role="menu" hidden><war-button variant="ghost" role="menuitem">Rename</war-button><war-button variant="ghost" role="menuitem">Delete</war-button></div>`,
  setup(stage, log) {
    const trigger = stage.querySelector('war-button') as HTMLElement & {
      expanded?: boolean;
    };
    const menu = stage.querySelector<HTMLElement>('[role=menu]');
    const toggle = (open: boolean) => {
      trigger.expanded = open;
      if (menu) menu.hidden = !open;
    };
    toggle(false);
    trigger.addEventListener('war-click', () => toggle(!trigger.expanded));
    menu?.addEventListener('war-click', (event) => {
      log(`chose ${(event.target as HTMLElement).textContent ?? ''}`);
      toggle(false);
    });
  },
});
