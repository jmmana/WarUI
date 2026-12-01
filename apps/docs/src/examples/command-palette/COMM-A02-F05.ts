import type { Example } from '../../lib/examples.js';
import {
  applySheetPresentation,
  sheetItemStyle,
  applyPresentationStyle,
} from '../../../../../packages/components/src/controllers/overlay/presentation.js';

const frames = [
  { value: '390x844', label: '390 x 844 (phone)' },
  { value: '360x740', label: '360 x 740 (small phone)' },
  { value: '768x1024', label: '768 x 1024 (tablet)' },
] as const;

/** The previous render's sheet must release its scroll lock and key listener. */
const disposers = new WeakMap<HTMLElement, () => void>();

const example: Example = {
  featureId: 'COMM-A02-F05',
  title: 'Command palette fullscreen mobile sheet',
  description:
    'Shows the palette as a full-viewport sheet for small touch screens, with a visible close button, safe-area padding and 44px touch targets. The live demo uses a device frame and the presentation helpers; the command palette element itself is not implemented yet, so the framework snippets show the planned API. Safe-area insets are 0 on devices without a notch or home indicator. Rotation reflows the layout because the sheet is sized with percentages and never closes on resize.',
  expectedBehavior:
    'Opening covers the whole device frame. Content respects the notch and home-indicator insets when safeAreaInsets is on. The close button and Escape both dismiss the sheet. Page scroll is locked underneath and restored on close.',
  status: 'planned',
  api: [
    { kind: 'property', name: 'mode', type: "'sheet'", description: 'Selects fullscreen sheet presentation.' },
    { kind: 'property', name: 'showCloseButton', type: 'boolean', description: 'Shows a labelled close button. Escape still closes when false.' },
    { kind: 'property', name: 'closeButtonLabel', type: 'string', description: 'Accessible name of the close button. Defaults to "Close".' },
    { kind: 'property', name: 'safeAreaInsets', type: 'boolean', description: 'Pads the sheet with env(safe-area-inset-*).' },
    { kind: 'event', name: 'openChange', type: 'CustomEvent<{ open: boolean }>', description: 'Fires when the sheet opens or closes.' },
  ],
  controls: [
    {
      name: 'frame',
      label: 'Device frame size',
      type: 'select',
      default: '390x844',
      options: frames,
    },
    { name: 'showCloseButton', label: 'Show close button', type: 'checkbox', default: true },
    { name: 'safeAreaInsets', label: 'Safe-area insets', type: 'checkbox', default: true },
    { name: 'open', label: 'Open', type: 'checkbox', default: false },
  ],
  sources: {
    html: `<war-command-palette mode="sheet" show-close-button close-button-label="Close search" safe-area-insets></war-command-palette>`,
    react: `<WarCommandPalette mode="sheet" showCloseButton closeButtonLabel="Close search" safeAreaInsets open={open} onOpenChange={(e) => setOpen(e.detail.open)} />`,
    angular: `<war-command-palette mode="sheet" [showCloseButton]="true" closeButtonLabel="Close search" [safeAreaInsets]="true" (openChange)="open = $event.detail.open"></war-command-palette>`,
    vue: `<WarCommandPalette mode="sheet" show-close-button close-button-label="Close search" safe-area-insets :open="open" @open-change="open = $event.detail.open" />`,
    blazor: `<WarCommandPalette Mode="sheet" ShowCloseButton="true" CloseButtonLabel="Close search" SafeAreaInsets="true" OpenChange="OnOpenChange" />`,
  },
  render(target, values) {
    disposers.get(target)?.();
    disposers.delete(target);
    const doc = target.ownerDocument;
    const [width = 390, height = 844] = String(values.frame)
      .split('x')
      .map(Number);

    const frame = doc.createElement('div');
    frame.style.cssText = `position:relative;overflow:hidden;border:2px solid currentColor;border-radius:24px;max-width:100%;width:${width}px;height:${height}px`;
    const page = doc.createElement('div');
    page.style.padding = '24px';
    const trigger = doc.createElement('button');
    trigger.type = 'button';
    trigger.textContent = 'Open search';
    trigger.setAttribute('aria-label', 'Open search');
    const status = doc.createElement('p');
    status.setAttribute('aria-live', 'polite');
    page.append(trigger, status);

    const panel = doc.createElement('div');
    panel.hidden = true;
    panel.style.background = 'Canvas';
    panel.style.color = 'CanvasText';
    const search = doc.createElement('input');
    search.type = 'search';
    search.setAttribute('aria-label', 'Search commands');
    search.style.cssText = 'display:block;width:100%;box-sizing:border-box;font-size:1.25rem;min-height:44px';
    const list = doc.createElement('ul');
    list.style.cssText = 'list-style:none;margin:0;padding:0';
    for (const name of ['Open settings', 'New document', 'Switch theme']) {
      const item = doc.createElement('li');
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.style.width = '100%';
      applyPresentationStyle(button, sheetItemStyle());
      item.append(button);
      list.append(item);
    }
    panel.append(search, list);
    frame.append(page, panel);
    target.replaceChildren(frame);

    let dispose: (() => void) | undefined;
    const setOpen = (next: boolean, notify: boolean): void => {
      if (next === (dispose !== undefined)) return;
      if (next) {
        panel.hidden = false;
        page.inert = true;
        dispose = applySheetPresentation(panel, {
          contained: true,
          safeAreaInsets: values.safeAreaInsets === true,
          showCloseButton: values.showCloseButton === true,
          closeButtonLabel: 'Close search',
          onClose: () => setOpen(false, true),
        });
        if (notify) search.focus({ preventScroll: true });
      } else {
        dispose?.();
        dispose = undefined;
        panel.hidden = true;
        page.inert = false;
        if (notify) trigger.focus({ preventScroll: true });
      }
      if (notify) status.textContent = `openChange: open=${String(next)}`;
    };
    trigger.addEventListener('click', () => setOpen(true, true));
    disposers.set(target, () => setOpen(false, false));
    setOpen(values.open === true, false);
  },
};

export default example;