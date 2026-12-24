import { nothing, type TemplateResult } from 'lit';
import { loadFeature } from '../../base/features.js';
import type * as Transform from './features/transform.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

type Options = { action?: string; targetLanguage?: string };

/** Runs the `transform` hook; its code arrives with the property. */
export function handleRunTransform(host: WarTextAreaHost, options?: Options): Promise<boolean> {
  if (!host.transform || host.disabled || host.readOnly) return Promise.resolve(false);
  const loaded = host.feature<typeof Transform>('transform');
  return loaded ? loaded.handleRunTransform(host, options) : loadAndRunTransform(host, options);
}

/** Waits for the transform code; a discard or a later call in between cancels this one. */
async function loadAndRunTransform(host: WarTextAreaHost, options?: Options): Promise<boolean> {
  const ticket = ++host.transformRequestId;
  const loaded = await loadFeature<typeof Transform>(host, 'transform');
  if (ticket !== host.transformRequestId) return false;
  if (loaded) return loaded.handleRunTransform(host, options);
  host.announce(getMessage(host, 'textAreaTransformError'));
  return false;
}

/** Applies the preview; only the loaded transform code can have made one. */
export function applyTransformPreview(host: WarTextAreaHost): boolean {
  return host.feature<typeof Transform>('transform')?.applyTransformPreview(host) ?? false;
}

/** Discards the active transform preview without altering text. */
export function handleDiscardTransformPreview(host: WarTextAreaHost): void {
  host.transformRequestId += 1;
  host.isTransformLoading = false;
  host.transformPreview = undefined;
  host.transformError = '';
}

/** Renders the transform preview. */
export function renderTransformPreview(host: WarTextAreaHost): typeof nothing | TemplateResult<1> {
  return host.feature<typeof Transform>('transform')?.renderTransformPreview(host) ?? nothing;
}
