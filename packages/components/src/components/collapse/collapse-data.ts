import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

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

/** Executes loadProvided for WarCollapse. */
export async function loadProvided(host: CollapseHost): Promise<boolean> {
  const provider = host.contentProvider;
  if (!provider || !host.isConnected) return false;
  const attempt = (host.providedAttempt += 1);
  host.providing = true;
  try {
    const value = await provider();
    if (attempt !== host.providedAttempt) return false;
    const holder = host.ownerDocument.createElement('div');
    holder.setAttribute('data-war-provided', '');
    if (typeof value === 'string') holder.textContent = value;
    else if (value instanceof Node) holder.append(value);
    else
      throw new TypeError(
        'The content provider returned an unsupported value',
      );
    host.provided?.remove();
    host.provided = holder;
    host.append(holder);
    host.providedFailure = undefined;
    host.providedLoaded = true;
    host.removeProvidedError();
    host.removeAttribute('data-error');
    return true;
  } catch (error) {
    if (attempt !== host.providedAttempt) return false;
    host.providedFailure = error;
    host.setAttribute('data-error', '');
    host.showProvidedError();
    host.emit('collapse-error', {
      error,
      attempt,
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return false;
  } finally {
    if (attempt === host.providedAttempt) host.providing = false;
  }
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
