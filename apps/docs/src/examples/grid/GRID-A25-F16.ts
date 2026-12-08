import { createDialogLayout, fitContentWidth } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const layout = createDialogLayout(dialog, gridElement, {
  popupContainer: 'dialog',
  onLayoutReady: ({ width }) => console.log('layoutready', width),
});
dialog.showModal();
layout.open();
dialog.addEventListener('cancel', (e) => layout.handleEscape(e));
dialog.addEventListener('close', () => layout.close());`;

const css = `
.f16-dialog{padding:12px;border:1px solid var(--war-color-border,#64748b);border-radius:8px;background:var(--war-color-surface,#fff);color:var(--war-color-on-surface,#1f2937);max-width:100vw;max-height:100vh}
.f16-dialog::backdrop{background:rgba(0,0,0,.55)}
.f16-dialog[open].f16-scale{animation:f16-scale 250ms ease-out}
.f16-dialog[open].f16-slide{animation:f16-slide 250ms ease-out}
@keyframes f16-scale{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes f16-slide{from{transform:translateY(60px);opacity:0}to{transform:translateY(0);opacity:1}}
.f16-popup{position:fixed;inset:auto;margin:0;padding:6px;border:1px solid var(--war-color-border,#64748b);border-radius:6px;background:var(--war-color-surface,#fff);color:var(--war-color-on-surface,#1f2937);display:flex;flex-direction:column;gap:4px}
.f16-row{display:flex;gap:8px;align-items:center;margin-bottom:8px}
.f16-popup:not(:popover-open){display:none}
@media (prefers-reduced-motion:reduce){.f16-dialog[open]{animation:none!important}}
`;

export default {
  featureId: 'GRID-A25-F16',
  title: 'Sizing in modals and dialogs',
  description:
    'A native dialog contains a grid. Column sizes come from layout size, so open animations do not change them.',
  expectedBehavior:
    'Column widths are identical regardless of the animation. Filter menus sit above the dialog backdrop and align to their button. Escape closes the menu first, then the dialog. Reopening keeps one observer.',
  controls: [
    {
      name: 'animation',
      label: 'Open animation',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'None' },
        { value: 'scale', label: 'Scale' },
        { value: 'slide', label: 'Slide' },
      ],
    },
    {
      name: 'size',
      label: 'Dialog size',
      type: 'select',
      default: 'fixed',
      options: [
        { value: 'fixed', label: 'Fixed' },
        { value: 'fit', label: 'Fit content' },
        { value: 'fullscreen', label: 'Fullscreen' },
      ],
    },
    {
      name: 'container',
      label: 'Popup container',
      type: 'select',
      default: 'dialog',
      options: [
        { value: 'dialog', label: 'Inside dialog' },
        { value: 'body', label: 'Body' },
      ],
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createDialogLayout',
      description:
        'Measures layout size and finalizes after the open transition.',
    },
    {
      kind: 'Method',
      name: 'refreshLayout',
      description: 'Measures now.',
    },
    {
      kind: 'Event',
      name: 'layoutready',
      description: 'Fires once per open after the transition settled.',
    },
    {
      kind: 'Option',
      name: 'popupContainer',
      description: "'dialog', 'body' or an element for popups.",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const animation = String(values.animation);
    const size = String(values.size);
    const container = String(values.container) === 'body' ? 'body' : 'dialog';

    const style = doc.createElement('style');
    style.textContent = css;
    const open = doc.createElement('button');
    open.type = 'button';
    open.className = 'wgd-btn primary';
    open.textContent = 'Open dialog';
    const dialog = doc.createElement('dialog');
    dialog.className = `f16-dialog${animation === 'none' ? '' : ` f16-${animation}`}`;
    dialog.setAttribute('aria-label', 'Pick customers');
    target.append(style, open, dialog);

    const top = doc.createElement('div');
    top.className = 'f16-row';
    const closeButton = doc.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'wgd-btn';
    closeButton.textContent = 'Close dialog';
    const filterButton = doc.createElement('button');
    filterButton.type = 'button';
    filterButton.className = 'wgd-btn';
    filterButton.textContent = 'Open filter menu';
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Dialog layout status');
    status.value = 'Grid width: pending';
    top.append(closeButton, filterButton, status);
    const body = doc.createElement('div');
    dialog.append(top, body);

    const grid = createPeopleGrid(500);
    mountGridDemo(body, { grid, height: 240, label: 'Customers' });
    const intrinsic = grid
      .getColumns()
      .reduce((sum, column) => sum + (column.width ?? 120), 0);

    if (size === 'fixed') dialog.style.width = '640px';
    else if (size === 'fit') dialog.style.width = 'fit-content';
    else {
      dialog.style.cssText += ';width:100vw;height:100vh;margin:0';
    }
    const applyFit = () => {
      if (size === 'fit')
        body.style.width = `${fitContentWidth(intrinsic, Math.floor(window.innerWidth * 0.9))}px`;
    };
    applyFit();

    let ready = 0;
    const layout = createDialogLayout(dialog, body, {
      popupContainer: container,
      settleMs: animation === 'none' ? 0 : 500,
      onLayoutReady: () => report(),
      onViewportChange: () => report(),
    });
    function report() {
      if (layout.isSettled() && layout.isOpen()) {
        if (status.dataset.counted !== String(layout.isSettled()))
          status.dataset.counted = String(layout.isSettled());
      }
      status.value = `Grid width: ${layout.getViewport().width}px. layoutready fired ${ready} ${ready === 1 ? 'time' : 'times'}. Observers: ${layout.getObserverCount()}`;
    }
    body.addEventListener('layoutready', () => {
      ready++;
      report();
    });

    let popup: HTMLElement | undefined;
    let release: (() => void) | undefined;
    const closePopup = () => {
      release?.();
      release = undefined;
      if (popup) {
        try {
          popup.hidePopover();
        } catch {
          /* not shown */
        }
        popup.remove();
        popup = undefined;
      }
      filterButton.setAttribute('aria-expanded', 'false');
      filterButton.focus();
    };
    filterButton.setAttribute('aria-haspopup', 'menu');
    filterButton.setAttribute('aria-expanded', 'false');
    filterButton.addEventListener('click', () => {
      if (popup) {
        closePopup();
        return;
      }
      const menu = doc.createElement('div');
      menu.className = 'f16-popup';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', 'Filter menu');
      menu.setAttribute('popover', 'manual');
      for (const text of ['Contains', 'Equals']) {
        const item = doc.createElement('button');
        item.type = 'button';
        item.className = 'wgd-btn';
        item.setAttribute('role', 'menuitem');
        item.textContent = text;
        item.addEventListener('click', closePopup);
        menu.append(item);
      }
      layout.getPopupContainer().append(menu);
      const rect = filterButton.getBoundingClientRect();
      menu.style.top = `${rect.bottom + 4}px`;
      menu.style.left = `${rect.left}px`;
      try {
        menu.showPopover();
      } catch {
        /* Popover API unavailable */
      }
      popup = menu;
      release = layout.registerPopup(menu, () => {
        release = undefined;
        closePopup();
      });
      filterButton.setAttribute('aria-expanded', 'true');
    });

    dialog.addEventListener('cancel', (event) => {
      layout.handleEscape(event);
    });
    dialog.addEventListener('close', () => {
      if (popup) closePopup();
      layout.close();
      report();
    });
    closeButton.addEventListener('click', () => dialog.close());
    open.addEventListener('click', () => {
      applyFit();
      dialog.showModal();
      layout.open();
      report();
    });
  },
} satisfies Example;
