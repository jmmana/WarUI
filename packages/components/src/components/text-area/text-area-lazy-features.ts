import type * as Api from './features/api.js';
import { loadFeature } from '../../base/features.js';
import {
  type WarTextAreaLazyFeature,
  loadTextAreaFeatureModule,
  formatBoundaryError,
  type WarTextAreaLazyFeatureStatus,
  observeSharedIntersection,
} from './text-area-reliability-helpers.js';
import type { WarTextAreaFeatureLoadDetail } from './text-area-feature-event-types.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getTestIdAttr } from './text-area-diagnostics.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Loads the `api` feature (once) and returns its module. */
export async function handleApiFeature(
  host: WarTextAreaHost,
): Promise<typeof Api> {
  return (
    host.feature<typeof Api>('api') ??
    (await loadFeature<typeof Api>(host, 'api'))!
  );
}

/** Lazily loads an optional feature module on demand, falling back cleanly on error. */
export async function loadFeatureForTextArea(
  host: WarTextAreaHost,
  feature: WarTextAreaLazyFeature,
): Promise<boolean> {
  const current = host.lazyFeatureState[feature];
  if (current?.status === 'loaded') return true;
  host.lazyFeatureState = {
    ...host.lazyFeatureState,
    [feature]: { feature, status: 'loading' },
  };
  host.announce(getMessage(host, 'textAreaLazyLoading', { feature }));
  host.emit<WarTextAreaFeatureLoadDetail>('text-area-feature-load', {
    feature,
    status: 'loading',
  });
  try {
    await loadTextAreaFeatureModule(feature, host.featureLoader);
    host.lazyFeatureState = {
      ...host.lazyFeatureState,
      [feature]: { feature, status: 'loaded' },
    };
    host.emit<WarTextAreaFeatureLoadDetail>('text-area-feature-load', {
      feature,
      status: 'loaded',
    });
    return true;
  } catch (err) {
    const msg = formatBoundaryError(err);
    host.lazyFeatureState = {
      ...host.lazyFeatureState,
      [feature]: { feature, status: 'error', error: msg },
    };
    host.announce(getMessage(host, 'textAreaLazyFallback', { feature }));
    host.emit<WarTextAreaFeatureLoadDetail>('text-area-feature-load', {
      feature,
      status: 'error',
      error: msg,
    });
    return false;
  }
}

/** Returns the load status of every lazy feature module. */
export function getLazyStatus(
  host: WarTextAreaHost,
): Readonly<Record<WarTextAreaLazyFeature, WarTextAreaLazyFeatureStatus>> {
  return { ...host.lazyFeatureState };
}

/** Ensure feature and run for the text area. */
export async function loadFeatureAndRun(
  host: WarTextAreaHost,
  feature: WarTextAreaLazyFeature,
  action: () => void,
): Promise<void> {
  if (!host.lazy || host.lazyFeatureState[feature]?.status === 'loaded') {
    action();
    return;
  }
  const loaded = await host.loadFeature(feature);
  if (loaded && host.isConnected) {
    action();
  }
}

/** Attach lazy parts observer for the text area. @exception default-path */
export function applyLazyPartsObserver(host: WarTextAreaHost): void {
  host.unobserveSharedIntersection?.();
  host.unobserveSharedIntersection = undefined;
  if (!host.isConnected || !host.lazyParts || host.isPartsActivated) return;
  host.unobserveSharedIntersection = observeSharedIntersection(
    host,
    (visible) => {
      if (visible && !host.isPartsActivated) {
        host.isPartsActivated = true;
        host.unobserveSharedIntersection?.();
        host.unobserveSharedIntersection = undefined;
      }
    },
  );
}

/** Render lazy status for the text area. @exception default-path */
export function renderLazyStatus(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  const entries = Object.values(host.lazyFeatureState);
  const loadingItem = entries.find((entry) => entry.status === 'loading');
  const errorItem = entries.find((entry) => entry.status === 'error');
  if (!loadingItem && !errorItem) return nothing;
  return html`${
    loadingItem
      ? html`<div
          part="lazy-placeholder"
          class="lazy-placeholder"
          role="status"
          aria-live="polite"
        >
          <span
            >${getMessage(host, 'textAreaLazyLoading', { feature: loadingItem.feature })}</span
          >
        </div>`
      : nothing
  }${
    errorItem
      ? html`<div
          part="lazy-fallback"
          class="lazy-fallback"
          role="status"
          aria-live="polite"
        >
          <span
            >${getMessage(host, 'textAreaLazyFallback', { feature: errorItem.feature })}</span
          >
          <button
            type="button"
            part="retry-button"
            class="tool-btn"
            @click=${() => void host.loadFeature(errorItem.feature)}
          >
            ${getMessage(host, 'textAreaLazyRetry')}
          </button>
        </div>`
      : nothing
  }`;
}

/** Render error boundary for the text area. @exception default-path */
export function renderErrorBoundary(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (!host.boundaryErrorState.hasError) return nothing;
  return html`<div
    part="error-boundary"
    data-testid=${getTestIdAttr(host, 'error-boundary')}
    class="error-boundary"
    role="alert"
  >
    <span>
      ${getMessage(host, 'textAreaBoundaryErrorTitle', {
        source: host.boundaryErrorState.source,
      })}:
      ${host.boundaryErrorState.message}
    </span>
    <button
      type="button"
      part="retry-button"
      data-testid=${getTestIdAttr(host, 'retry')}
      class="tool-btn"
      @click=${() => void host.retry()}
    >
      ${getMessage(host, 'textAreaBoundaryRetry')}
    </button>
  </div>`;
}
