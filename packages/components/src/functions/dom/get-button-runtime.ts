import type { ButtonRuntime } from '../../components/button/button-host.js';
import { RUNTIMES } from '../../components/button/button-host.js';

/** Returns the shared runtime record of a button, creating it on first use. */
export function getButtonRuntime(host: Element): ButtonRuntime {
  let runtime = RUNTIMES.get(host);
  if (!runtime) RUNTIMES.set(host, (runtime = {}));
  return runtime;
}
