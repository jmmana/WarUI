/** Lazy content of a popover with `loadContent`: load, abort, retry and error state. */
import type { PopoverHost } from './popover-host.js';

/** Loads the content of `host` again, dropping any load still running. */
export async function updatePanelContent(host: PopoverHost): Promise<void> {
  if (!host.loadContent) return;
  host.abort?.abort();
  const abort = (host.abort = new AbortController());
  host.loading = true;
  host.error = '';
  host.loaded = false;
  try {
    const content = await host.loadContent(abort.signal, host.format);
    if (abort.signal.aborted) return;
    host.busyContent = content;
    host.loaded = true;
  } catch (error) {
    if (abort.signal.aborted) return;
    host.error = host.text('popoverError');
    host.fire('error', { error: String(error) });
  } finally {
    if (host.abort === abort) host.loading = false;
  }
  await host.updateComplete;
  void host.reposition();
}
