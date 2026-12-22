import { html, nothing } from 'lit';
import {
  loadClassFeature,
  loadFeature,
  type WarFeatures,
} from '../../base/features.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';

export type PanelModule = typeof import('./features/panel.js');

/** The `panel` feature module, or undefined until it has loaded. */
export function getPanelModule(host: DateTimePickerHost): PanelModule | undefined {
  return (
    host as unknown as { feature<T>(name: string): T | undefined }
  ).feature<PanelModule>('panel');
}

/** True when the panel takes part in the layout of the field: inline or eager. */
function isPanelInFlow(host: DateTimePickerHost): boolean {
  return host.display !== 'popup' || host.mountStrategy === 'eager';
}

/** True while the picker has to show its panel. */
function isPanelShown(host: DateTimePickerHost): boolean {
  return host.open || isPanelInFlow(host);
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

const panelLoads = new WeakMap<DateTimePickerHost, Promise<void>>();

/** The panel load a picker waits for, which ends after it asked for the update that draws it. */
export function getPanelLoad(host: DateTimePickerHost): Promise<void> | undefined {
  return panelLoads.get(host);
}

/** Loads the panel and records a failure, so it can be told and retried. */
function loadPanel(host: DateTimePickerHost): Promise<void> {
  host.panelState = 'loading';
  const load = loadFeature(host, 'panel').then((module) => {
    host.panelState = module ? undefined : 'failed';
    if (!module) host.open = false;
    host.requestUpdate();
    panelLoads.delete(host);
  });
  panelLoads.set(host, load);
  return load;
}

/** Starts the panel load when the panel has to show and is not there yet. */
export function syncPanelLoad(host: DateTimePickerHost): void {
  if (getPanelModule(host) || host.panelState === 'loading') return;
  if (!isPanelShown(host)) return;
  // After a failure only opening again (or Retry) tries again.
  if (host.panelState === 'failed' && !host.open) return;
  void loadPanel(host);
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
        void loadPanel(host);
        host.requestUpdate();
      }}
    >
      ${host.getUi('retry', 'Retry')}
    </button>
  </div>`;
}

/** True when the server already painted the field. */
function hasServerMarkup(host: DateTimePickerHost): boolean {
  return !host.hasUpdated && !!host.shadowRoot?.querySelector('[part]');
}

/**
 * Hides an inline or eager picker until its panel is there, so it is painted
 * whole. State, form value and methods keep working meanwhile.
 */
export function syncPanelPending(host: DateTimePickerHost): void {
  // A server render is not connected: its markup is never hidden.
  if (!host.isConnected) return;
  const pending =
    !getPanelModule(host) &&
    host.panelState !== 'failed' &&
    isPanelInFlow(host) &&
    (host.hasAttribute('data-panel-pending') ||
      (!host.hasUpdated && !hasServerMarkup(host)));
  host.toggleAttribute('data-panel-pending', pending);
}

/** True when the first update must wait, so a server painted panel hydrates. */
export function isPanelHeld(host: DateTimePickerHost): boolean {
  return (
    !getPanelModule(host) &&
    hasServerMarkup(host) &&
    !!host.shadowRoot?.querySelector('.panel')
  );
}

/** Loads the panel before hydration; after a failure the server panel is dropped. */
export async function handlePanelHold(host: DateTimePickerHost): Promise<void> {
  await loadPanel(host);
  if (getPanelModule(host)) return;
  // Without the panel code the server markup cannot be hydrated: render anew.
  for (const node of Array.from(host.shadowRoot?.children ?? []))
    if (node.localName !== 'style') node.remove();
  // Lit's hydrate support names this flag differently in each of its builds.
  const flags = host as unknown as Record<string, boolean>;
  for (const flag of ['_$AG', '_$needsHydration'])
    if (flag in flags) flags[flag] = false;
}

/** Renders the panel, or nothing while its code or a matching server node is missing. */
export function renderPanelSlot(host: DateTimePickerHost) {
  const module = getPanelModule(host);
  if (!module) return nothing;
  if (hasServerMarkup(host) && !host.shadowRoot!.querySelector('.panel')) {
    // The server rendered no panel (not the full entry): hydrate that first.
    void host.updateComplete.then(() => {
      host.requestUpdate();
    });
    return nothing;
  }
  return module.renderPanel(host);
}

/**
 * Queues a call that needs the panel DOM while the panel is still on its way,
 * to run once it has rendered. Returns true when queued.
 */
export function handlePanelCall(
  host: DateTimePickerHost,
  task: () => void,
): boolean {
  if (getPanelModule(host) || host.panelState === 'failed') return false;
  if (!isPanelShown(host)) return false;
  handleFeatureCall(host, 'panel', task, true);
  return true;
}
