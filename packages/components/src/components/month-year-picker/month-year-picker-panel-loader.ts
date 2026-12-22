import { html, nothing } from 'lit';
import { en as panelMessages } from '@warlockcode/warui-core/i18n/messages/month-year-picker';
import { featureModule, loadFeature } from '../../base/features.js';
import { registerMessages } from '../../base/messages.js';
import type { MonthYearPickerHost } from './month-year-picker-host.js';

registerMessages('month-year-picker', 'en', panelMessages);

type PanelModule = typeof import('./features/panel.js');

const failed = new WeakSet<MonthYearPickerHost>();

/** Returns the calendar code, or undefined until it has loaded. */
const getPanelModule = (host: MonthYearPickerHost): PanelModule | undefined =>
  featureModule<PanelModule>(host, 'panel');

/** Loads the calendar code and records a failure, so it can be told and retried. */
async function handlePanelLoad(host: MonthYearPickerHost): Promise<void> {
  const module = await loadFeature<PanelModule>(host, 'panel');
  if (module) failed.delete(host);
  else failed.add(host);
  host.requestUpdate();
}

/** True when the server painted the field and it has not hydrated yet. */
const hasServerMarkup = (host: MonthYearPickerHost): boolean =>
  !host.hasUpdated && !!host.shadowRoot?.querySelector('.myp-root');

/** True when the server painted a picker that shows its calendar, but without it. */
export function isPanelMissing(host: MonthYearPickerHost): boolean {
  return (
    host.selectionMode === 'single' &&
    (host.inline || host.open) &&
    hasServerMarkup(host) &&
    !host.shadowRoot!.querySelector('.myp-popup')
  );
}

/** True when the first update must wait, so a server painted calendar hydrates. */
export function isPanelHeld(host: MonthYearPickerHost): boolean {
  return (
    host.selectionMode === 'single' &&
    !getPanelModule(host) &&
    hasServerMarkup(host) &&
    !!host.shadowRoot?.querySelector('.myp-popup')
  );
}

/** Loads the calendar before hydration; after a failure the server markup is dropped. */
export async function handlePanelHold(host: MonthYearPickerHost): Promise<void> {
  await handlePanelLoad(host);
  if (getPanelModule(host)) return;
  // Without the calendar code the server markup cannot be hydrated: render anew.
  for (const node of Array.from(host.shadowRoot?.children ?? []))
    if (node.localName !== 'style') node.remove();
  // Lit's hydrate support names this flag differently in each of its builds.
  const flags = host as unknown as Record<string, boolean>;
  for (const flag of ['_$AG', '_$needsHydration'])
    if (flag in flags) flags[flag] = false;
}

/** Renders the load failure of the calendar, with its Retry button. */
function renderPanelError(host: MonthYearPickerHost) {
  return html`<div class="myp-availability-error" part="load-error" role="alert">
    <span>${host.text('mypPanelLoadError')}</span>
    <button
      type="button"
      class="myp-retry-btn"
      part="retry"
      @click=${() => {
        failed.delete(host);
        host.requestUpdate();
      }}
    >
      ${host.text('mypRetry')}
    </button>
  </div>`;
}

/** Renders the calendar, its load failure, or nothing while its code or a matching server node is missing. */
export function renderPanelSlot(host: MonthYearPickerHost) {
  // The server painted no calendar: hydrate that first (see `isPanelMissing`).
  if (isPanelMissing(host)) return nothing;
  const module = getPanelModule(host);
  if (module) return module.renderPanel(host);
  if (failed.has(host)) return renderPanelError(host);
  // A server render is never connected.
  if (host.isConnected) void handlePanelLoad(host);
  return nothing;
}
