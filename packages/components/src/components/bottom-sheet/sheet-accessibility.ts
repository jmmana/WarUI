import type * as Layout from './features/layout.js';
import { devWarn } from '../../base/dev-warn.js';
import { releaseServerDialog } from '../../base/server-dialog.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarBottomSheetDetent } from './sheet-geometry.js';
import type { WarBottomSheetPanelDetail, WarBottomSheetErrorDetail } from './sheet-types.js';
import { catalog, luminance } from './sheet-constants.js';
import type { BottomSheetHost } from './sheet-host.js';
import type { WarBottomSheet } from './war-bottom-sheet.js';

/** Computes panels for WarBottomSheet. */
export function getPanels(host: BottomSheetHost): HTMLElement[] {
  return [...host.querySelectorAll<HTMLElement>(':scope > [data-war-panel]')];
}

/** Executes panelElement for WarBottomSheet. */
export function getPanelElement(host: BottomSheetHost, id: string): HTMLElement | undefined {
  return host.getPanels.find((element) => element.dataset.warPanel === id);
}

/** Executes syncPanels for WarBottomSheet. */
export function syncPanels(host: BottomSheetHost): void {
  const panels = host.getPanels;
  if (panels.length === 0) return;
  if (!host.getPanelElement(host.panel))
    host.panel = panels[0]!.dataset.warPanel ?? '';
  for (const element of panels)
    element.hidden = element.dataset.warPanel !== host.panel;
}

/** Executes setPanel for WarBottomSheet. */
export function setPanel(host: BottomSheetHost, panel: string): void {
  host.panel = panel;
  host.syncPanels();
  host.emit<WarBottomSheetPanelDetail>('panel-change', {
    panel,
    depth: host.panelHistory.length,
  });
  host.requestUpdate();
  if (host.isTarget) host.applyLayout();
}

/** Computes reducedMotion for WarBottomSheet. */
export function isReducedMotion(host: BottomSheetHost): boolean {
  if (WarUIConfig.get().respectReducedMotion === false) return false;
  return (
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches === true
  );
}

/** Executes syncTheme for WarBottomSheet. */
export function syncTheme(host: BottomSheetHost): void {
  host.feature<typeof Layout>('layout')?.syncTheme(host as unknown as WarBottomSheet);
}

/** Computes language for WarBottomSheet. */
export function getLanguage(host: BottomSheetHost): string {
  return (
    host.locale ||
    WarUIConfig.get().locale ||
    host.closest('[lang]')?.getAttribute('lang') ||
    host.i18n.locale
  );
}

/** Executes text for WarBottomSheet. */
export function getText(host: BottomSheetHost, key: string): string {
  return (
    host.i18nOverrides[key] ??
    WarUIConfig.get().i18n?.[key] ??
    catalog.format(key, host.getLanguage)
  );
}

/** Executes percent for WarBottomSheet. */
export function getPercent(host: BottomSheetHost, detent: WarBottomSheetDetent): number {
  const { height } = host.hostSize;
  return height ? Math.round((detent.height / height) * 100) : 0;
}

/** Executes valueText for WarBottomSheet. */
export function getValueText(host: BottomSheetHost, detent: WarBottomSheetDetent): string {
  const index = host.resolved.findIndex((entry) => entry.id === detent.id);
  const named = host.snapPointLabels[index] ?? detent.label;
  if (named) return named;
  const value = host.getPercent(detent) / 100;
  const options = {
    style: 'percent',
    numberingSystem: host.numberingSystem || undefined,
  } as Intl.NumberFormatOptions;
  try {
    return new Intl.NumberFormat(host.getLanguage, options).format(value);
  } catch {
    return new Intl.NumberFormat('en', { style: 'percent' }).format(value);
  }
}

/** Executes fail for WarBottomSheet. */
export function applyFail(host: BottomSheetHost, message: string): void {
  devWarn('war-bottom-sheet', message);
  host.emit<WarBottomSheetErrorDetail>('config-error', { message });
}

/** Executes diagnose for WarBottomSheet. */
export function applyDiagnose(host: BottomSheetHost): void {
  if (host.headless && !host.querySelector('[data-war-body]'))
    host.applyFail('headless needs an element marked data-war-body.');
  if (
    !host.heading &&
    !host.label &&
    !host.hasAttribute('aria-label') &&
    !host.querySelector(':scope > [slot="header"]')
  )
    devWarn('war-bottom-sheet', 'give the sheet a heading or a label.');
  if (!host.dismissible && !host.closeButton && !host.actions.length)
    devWarn(
      'war-bottom-sheet',
      'dismissible="false" without a close button or actions traps the user.',
    );
  if (!host.modal && host.getAttribute('backdrop') === 'dim')
    devWarn('war-bottom-sheet', 'backdrop has no effect when modal="false".');
  const panel = host.surface;
  if (!panel) return;
  const style = getComputedStyle(panel);
  const a = luminance(style.color);
  const b = luminance(style.backgroundColor);
  if (a !== null && b !== null) {
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5)
      devWarn(
        'war-bottom-sheet',
        `text contrast ${ratio.toFixed(2)}:1 is below 4.5:1.`,
      );
  }
}

/** Executes syncDialog for WarBottomSheet. */
export function syncDialog(host: BottomSheetHost): void {
  const dialog = host.renderRoot.querySelector<HTMLDialogElement>('dialog');
  if (!dialog || !host.isConnected) return;
  const wanted = host.phase !== 'closed';
  if (wanted) releaseServerDialog(dialog);
  if (wanted && !dialog.open) {
    // Only a modal, uncontained sheet may make the page inert.
    if (host.modal && !host.contained) dialog.showModal();
    else dialog.show();
  } else if (!wanted && dialog.open) dialog.close();
}
