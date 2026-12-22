/** Announces an action and runs it through the provider. */
import type { FileManagerState } from './file-manager-state.js';
import type { WarFileAction } from './file-manager-types.js';

/** Announces an action and runs it; the folders are read again afterwards. */
export async function handleOperation(
  host: FileManagerState,
  action: WarFileAction,
  detail: unknown,
  call: (() => Promise<unknown>) | undefined,
  touched: readonly string[],
): Promise<boolean> {
  if (!host.fire(action, detail, true)) return false;
  if (!call) return true;
  host.isBusy = true;
  host.notice = undefined;
  host.requestUpdate();
  try {
    await call();
    if (host.source.isRemote)
      await Promise.all(
        [...new Set(touched)].map((id) => host.source.load(id)),
      );
    return true;
  } catch (error) {
    host.fire('error', { action, error });
    host.notice = { key: 'fileManager.actionError' };
    host.announce(host.message('fileManager.actionError'));
    return false;
  } finally {
    host.isBusy = false;
    host.requestUpdate();
  }
}
