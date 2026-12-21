import type * as Actions from './features/actions.js';
import type * as I18n from './features/i18n.js';
import type * as Media from './features/media.js';
import type * as Theming from './features/theming.js';
import type * as Wizard from './features/wizard.js';
import { coreMessages } from './modal-constants.js';
import type { ModalHost } from './modal-host.js';
import type { WarModal } from './war-modal.js';

/** Executes applySurfaceStyle for WarModal. @exception default-path */
export function applySurfaceStyle(host: ModalHost): void {
  const dialog = host.renderRoot.querySelector('dialog');
  if (!dialog) return;
  const next = host.surfaceStyle();
  for (const name of host.surfaceNames)
    if (!(name in next)) dialog.style.removeProperty(name);
  for (const [name, value] of Object.entries(next))
    dialog.style.setProperty(name, value);
  host.surfaceNames = Object.keys(next);
}

/** Executes next for WarModal. */
export function next(host: ModalHost): boolean {
  return host.feature<typeof Wizard>('wizard')?.next(host as unknown as WarModal) ?? false;
}

/** Executes back for WarModal. */
export function back(host: ModalHost): void {
  host.feature<typeof Wizard>('wizard')?.back(host as unknown as WarModal);
}

/** Executes showMedia for WarModal. */
export function showMedia(host: ModalHost, index: number): void {
  host.feature<typeof Media>('media')?.showMedia(host as unknown as WarModal, index);
}

/** Executes printableContent for WarModal. */
export function printableContent(host: ModalHost): HTMLElement {
  const doc = host.ownerDocument;
  const root = doc.createElement('article');
  if (host.printLayout === 'full') {
    const title = doc.createElement('h1');
    title.textContent = host.heading;
    const subtitle = doc.createElement('p');
    subtitle.textContent = host.subtitle;
    root.append(title, subtitle);
  }
  for (const node of host.childNodes) {
    if (node instanceof Element && node.slot === 'footer') continue;
    root.append(node.cloneNode(true));
  }
  for (const control of root.querySelectorAll('button')) control.remove();
  return root;
}

/** Executes print for WarModal. */
export function print(host: ModalHost): void {
  const doc = host.ownerDocument;
  const frame = doc.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  doc.body.append(frame);
  const view = frame.contentWindow;
  if (view) {
    view.document.body.append(
      view.document.importNode(host.printableContent(), true),
    );
    view.print();
  }
  frame.remove();
}

/** Executes retry for WarModal. */
export async function retry(host: ModalHost): Promise<void> {
  host.failure = undefined;
  host.loaded = undefined;
  await host.feature<typeof Actions>('actions')?.load(host as unknown as WarModal);
}

/** Executes fail for WarModal. */
export function fail(host: ModalHost, error: unknown): void {
  host.failure = error;
  host.emit('error', { error });
  host.requestUpdate();
}

/** Executes moveBy for WarModal. */
export function moveBy(host: ModalHost, x: number, y: number): void {
  const view = host.ownerDocument.defaultView;
  const limitX = (view?.innerWidth ?? 1024) / 2;
  const limitY = (view?.innerHeight ?? 768) / 2;
  const clamp = (value: number, limit: number) =>
    Math.max(-limit, Math.min(limit, value));
  host.shift = {
    x: clamp(host.shift.x + x, limitX),
    y: clamp(host.shift.y + y, limitY),
  };
  host.requestUpdate();
}

/** Executes resizeBy for WarModal. */
export function resizeBy(host: ModalHost, width: number, height: number): void {
  const rect = host.dialog?.getBoundingClientRect();
  const base = host.box ?? {
    width: rect?.width || host.minWidth,
    height: rect?.height || host.minHeight,
  };
  host.box = {
    width: Math.max(host.minWidth, base.width + width),
    height: Math.max(host.minHeight, base.height + height),
  };
  host.store('size', `${host.box.width}x${host.box.height}`);
  host.requestUpdate();
}

/** Executes text for WarModal. @exception default-path */
export function text(host: ModalHost, key: string, values: Record<string, string | number> = {}) {
  const i18n = host.feature<typeof I18n>('i18n');
  if (i18n) return i18n.text(host as unknown as WarModal, key, values);
  let template = coreMessages[key] ?? key;
  if (key === 'errors')
    template =
      Number(values.count) === 1
        ? '{count} field needs attention'
        : '{count} fields need attention';
  else if (key === 'remaining')
    template =
      Number(values.count) === 1
        ? 'Closes in {count} second'
        : 'Closes in {count} seconds';
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    values[name] === undefined ? match : String(values[name]),
  );
}

/** Executes showTip for WarModal. */
export function showTip(host: ModalHost, value: string): void {
  host.tip = value;
  host.requestUpdate();
}

/** Executes surfaceStyle for WarModal. @exception default-path */
export function surfaceStyle(host: ModalHost): Record<string, string> {
  const vars: [string, string][] = [
    ['--war-modal-width', host.width],
    ['--war-modal-max-height', host.maxHeight],
    ['--war-modal-offset', host.offset],
    ['--war-modal-padding', host.padding],
    ['--war-modal-hero-height', host.heroHeight],
    [
      '--_opacity',
      `${Math.round(Math.min(1, Math.max(0, host.backdropOpacity)) * 100)}%`,
    ],
    [
      '--war-modal-duration',
      host.duration === 160 ? '' : `${host.duration}ms`,
    ],
  ];
  vars.push(
    [
      '--war-modal-font-scale',
      host.fontScale === 1 ? '' : `${host.fontScale}`,
    ],
    ['--war-modal-writing-mode', host.writingMode],
  );
  const paletteVars =
    host.feature<typeof Theming>('theming')?.paletteVars(host as unknown as WarModal);
  if (paletteVars) vars.push(...paletteVars);
  if (host.box && host.view === 'normal')
    vars.push(
      ['width', `${host.box.width}px`],
      ['height', `${host.box.height}px`],
      ['max-width', '100vw'],
    );
  if ((host.shift.x || host.shift.y) && host.view === 'normal')
    vars.push(['translate', `${host.shift.x}px ${host.shift.y}px`]);
  return Object.fromEntries(vars.filter(([, value]) => value));
}
