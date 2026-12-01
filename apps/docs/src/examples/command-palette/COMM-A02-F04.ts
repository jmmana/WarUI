import type { Example } from '../../lib/examples.js';
import {
  applyPresentationStyle,
  drawerAttributes,
  drawerBehavior,
  drawerStyle,
  type DrawerSide,
} from '../../../../../packages/components/src/controllers/overlay/presentation.js';

const sides = ['left', 'right', 'top', 'bottom'] as const;

const example: Example = {
  featureId: 'COMM-A02-F04',
  title: 'Command palette drawer mode',
  description:
    'Presents the palette as a panel that slides in from a chosen viewport edge. The live demo is contained in a preview stage and uses the presentation helpers; the command palette element itself is not implemented yet, so the framework snippets show the planned API.',
  expectedBehavior:
    'Opening slides the panel in from the selected edge. When modal is on, a backdrop appears, the page behind is inert and focus stays in the drawer. When modal is off, the page behind stays interactive and Tab can leave the drawer. Escape closes the drawer and focus returns to the trigger.',
  status: 'planned',
  api: [
    { kind: 'property', name: 'mode', type: "'drawer'", description: 'Selects drawer presentation.' },
    { kind: 'property', name: 'drawerSide', type: "'left' | 'right' | 'top' | 'bottom' | 'start' | 'end'", description: 'Edge the drawer attaches to and slides from. start/end mirror in RTL.' },
    { kind: 'property', name: 'drawerSize', type: 'string', description: 'CSS length: width for left/right, height for top/bottom. Capped at 100vw / 100vh.' },
    { kind: 'property', name: 'modal', type: 'boolean', description: 'Traps focus and makes the background inert when true.' },
    { kind: 'property', name: 'backdrop', type: 'boolean', description: 'Shows a backdrop when modal is true.' },
    { kind: 'event', name: 'openChange', type: 'CustomEvent<{ open: boolean }>', description: 'Fires when the drawer opens or closes.' },
  ],
  controls: [
    {
      name: 'drawerSide',
      label: 'Drawer side',
      type: 'select',
      default: 'right',
      options: sides.map((value) => ({ value, label: value })),
    },
    { name: 'drawerSize', label: 'Drawer size (CSS length)', type: 'text', default: '420px' },
    { name: 'modal', label: 'Modal', type: 'checkbox', default: true },
    { name: 'open', label: 'Open', type: 'checkbox', default: false },
  ],
  sources: {
    html: `<war-command-palette mode="drawer" drawer-side="right" drawer-size="420px" modal></war-command-palette>`,
    react: `<WarCommandPalette mode="drawer" drawerSide="right" drawerSize="420px" modal open={open} onOpenChange={(e) => setOpen(e.detail.open)} />`,
    angular: `<war-command-palette mode="drawer" drawerSide="right" drawerSize="420px" [modal]="true" (openChange)="open = $event.detail.open"></war-command-palette>`,
    vue: `<WarCommandPalette mode="drawer" drawer-side="right" drawer-size="420px" modal :open="open" @open-change="open = $event.detail.open" />`,
    blazor: `<WarCommandPalette Mode="drawer" DrawerSide="right" DrawerSize="420px" Modal="true" OpenChange="OnOpenChange" />`,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const side = String(values.drawerSide) as DrawerSide;
    const modal = values.modal === true;
    const behavior = drawerBehavior({ modal });
    const make = <K extends keyof HTMLElementTagNameMap>(
      tag: K,
      text?: string,
    ): HTMLElementTagNameMap[K] => {
      const element = doc.createElement(tag);
      if (text !== undefined) element.textContent = text;
      return element;
    };

    const stage = make('div');
    stage.style.cssText =
      'position:relative;overflow:hidden;min-height:320px;border:1px solid currentColor';
    const main = make('div');
    main.style.padding = '16px';
    const trigger = make('button', 'Toggle drawer');
    trigger.type = 'button';
    const background = make('button', 'Background action');
    background.type = 'button';
    const status = make('p');
    status.setAttribute('aria-live', 'polite');
    main.append(trigger, ' ', background, status);

    const backdrop = make('div');
    backdrop.hidden = true;
    backdrop.style.cssText =
      'position:absolute;inset:0;background:rgba(0,0,0,.4)';
    const panel = make('div');
    panel.setAttribute('aria-label', 'Command palette');
    panel.style.cssText =
      'box-sizing:border-box;padding:16px;overflow:auto;background:Canvas;color:CanvasText';
    for (const [name, value] of Object.entries(drawerAttributes(modal)))
      panel.setAttribute(name, value);
    const close = make('button', 'Close');
    close.type = 'button';
    const search = make('input');
    search.type = 'search';
    search.setAttribute('aria-label', 'Search commands');
    const list = make('ul');
    for (const name of ['Export selection', 'Archive selected', 'Assign owner'])
      list.append(make('li', name));
    panel.append(close, ' ', search, list);
    stage.append(main, backdrop, panel);
    target.replaceChildren(stage);

    let open = false;
    const setOpen = (next: boolean, notify: boolean): void => {
      const changed = next !== open;
      open = next;
      applyPresentationStyle(
        panel,
        drawerStyle({
          side,
          size: String(values.drawerSize),
          open,
          direction: doc.dir === 'rtl' ? 'rtl' : 'ltr',
          contained: true,
        }),
      );
      panel.inert = !open;
      backdrop.hidden = !(open && behavior.showBackdrop);
      main.inert = open && behavior.inertBackground;
      trigger.setAttribute('aria-expanded', String(open));
      if (!changed || !notify) return;
      status.textContent = `openChange: open=${String(open)}`;
      if (open) search.focus({ preventScroll: true });
      else trigger.focus({ preventScroll: true });
    };

    trigger.addEventListener('click', () => setOpen(!open, true));
    close.addEventListener('click', () => setOpen(false, true));
    backdrop.addEventListener('click', () => setOpen(false, true));
    stage.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && open) setOpen(false, true);
    });
    setOpen(values.open === true, false);
  },
};

export default example;