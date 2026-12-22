import { devWarn } from '../../base/dev-warn.js';

export type Decisions = typeof import('./alert-dialog-confirm-flows.js');

/** The confirm and secondary flows, downloaded when a dialog first opens. */
export const decisions: {
  module?: Decisions;
  load?: Promise<unknown>;
  importModule: () => Promise<Decisions>;
} = { importModule: () => import('./alert-dialog-confirm-flows.js') };

/** Downloads the flows once; a failed download is reported and a later call tries again. */
export function loadDecisions(): Promise<Decisions | undefined> {
  if (decisions.module) return Promise.resolve(decisions.module);
  const run = decisions.importModule().then(
    (module) => (decisions.module = module),
    (error: unknown) => {
      devWarn('war-alert-dialog', `actions failed to load: ${String(error)}`);
      return undefined;
    },
  );
  decisions.load = run.finally(() => delete decisions.load);
  return run;
}
