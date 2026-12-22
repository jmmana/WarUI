import type * as options from './features/options.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type { CollapseHost } from './collapse-host.js';

/** Computes error for WarCollapse. */
export function error(host: CollapseHost): Error | undefined {
  const failure = host.providedFailure;
  if (failure === undefined) return undefined;
  return failure instanceof Error
    ? failure
    : new Error(typeof failure === 'string' ? failure : 'Unknown error');
}

/** Computes errorState for WarCollapse. */
export function errorState(host: CollapseHost): 'none' | 'error' {
  return host.providedFailure === undefined ? 'none' : 'error';
}

/** Executes retry for WarCollapse. */
export async function retry(host: CollapseHost): Promise<boolean> {
  return host.loadProvided();
}

/** Records a failed content load, shows the retry box and reports it. */
function handleLoadFailure(host: CollapseHost): boolean {
  const error = new Error('The content feature failed to load');
  host.providing = false;
  host.providedFailure = error;
  host.setAttribute('data-error', '');
  host.showProvidedError();
  host.emit('collapse-error', { error, attempt: host.providedAttempt, message: error.message });
  return false;
}

/** Loads the content through the content feature, which downloads on first use. */
export function loadProvided(host: CollapseHost): Promise<boolean> {
  if (!host.contentProvider || !host.isConnected) return Promise.resolve(false);
  const loaded = featureModule<typeof options>(host, 'options');
  if (loaded) return loaded.loadProvided(host);
  host.providing = true;
  return loadFeature<typeof options>(host, 'options').then((feature) =>
    feature ? feature.loadProvided(host) : handleLoadFailure(host),
  );
}

/** Executes showProvidedError for WarCollapse. */
export function showProvidedError(host: CollapseHost): void {
  host.removeProvidedError();
  const box = host.ownerDocument.createElement('div');
  box.setAttribute('data-war-error', '');
  box.setAttribute('role', 'alert');
  const text = host.ownerDocument.createElement('span');
  text.textContent = host.i18n.message('collapseError');
  const retry = host.ownerDocument.createElement('button');
  retry.type = 'button';
  retry.textContent = host.i18n.message('collapseRetry');
  retry.addEventListener('click', () => void host.retry());
  box.append(text, ' ', retry);
  host.append(box);
}

/** Executes removeProvidedError for WarCollapse. */
export function removeProvidedError(host: CollapseHost): void {
  host.querySelector(':scope > [data-war-error]')?.remove();
}

/** Handles updateEmptyState callback for WarCollapse. */
export function updateEmptyState(host: CollapseHost): void {
  host.empty = !Array.from(host.childNodes).some((node) =>
    node.nodeType === 1
      ? !(node as Element).getAttribute('slot')
      : node.nodeType === 3 && !!node.textContent?.trim(),
  );
}
