import { html, nothing } from 'lit';
import {
  loadClassFeature,
  loadFeature,
  type WarFeatures,
} from '../../base/features.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

export type PanelModule = typeof import('./features/panel.js');

/** The `panel` feature module, or undefined until it has loaded. */
export function getPanelModule(host: DateTimePickerHost): PanelModule | undefined {
  return (
    host as unknown as { feature<T>(name: string): T | undefined }
  ).feature<PanelModule>('panel');
}

/** True while the picker has to show its panel. */
function isPanelShown(host: DateTimePickerHost): boolean {
  return (
    host.open || host.display !== 'popup' || host.mountStrategy === 'eager'
  );
}

/** Loads the panel on the first sign of use, so opening does not wait. */
export function syncPanelPreload(host: DateTimePickerHost): void {
  const load = (): void => {
    void loadClassFeature(
      host.constructor as unknown as { features?: WarFeatures },
      'panel',
    );
  };
  for (const name of ['pointerenter', 'pointerdown', 'focusin'])
    host.addEventListener(name, load, { once: true });
}

/** Loads the panel and records a failure, so it can be told and retried. */
function loadPanel(host: DateTimePickerHost): void {
  host.panelState = 'loading';
  void loadFeature(host, 'panel').then((module) => {
    host.panelState = module ? undefined : 'failed';
    if (!module) host.open = false;
    host.requestUpdate();
  });
}

/** Starts the panel load when the panel has to show and is not there yet. */
export function syncPanelLoad(host: DateTimePickerHost): void {
  if (getPanelModule(host) || host.panelState === 'loading') return;
  if (!isPanelShown(host)) return;
  // After a failure only opening again (or Retry) tries again.
  if (host.panelState === 'failed' && !host.open) return;
  loadPanel(host);
}

/** Renders the load failure of the panel, with its Retry button. */
export function renderPanelError(host: DateTimePickerHost) {
  if (host.panelState !== 'failed' || getPanelModule(host)) return nothing;
  return html`<div part="load-error" role="alert">
    ${host.i18n.message('dtpPanelLoadError')}
    <button
      type="button"
      part="retry"
      @click=${() => {
        if (host.display === 'popup') host.open = true;
        loadPanel(host);
        host.requestUpdate();
      }}
    >
      ${host.getUi('retry', 'Retry')}
    </button>
  </div>`;
}
