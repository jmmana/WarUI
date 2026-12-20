/**
 * Distribution layer of the transfer list: a framework-agnostic core with SSR,
 * adapter bindings and the audits that guard packaging (all pure functions).
 */
export type { TransferCoreKey, TransferItem, TransferRowKey, TransferCoreOptions, TransferCoreState, TransferCoreModule, TransferCore, TransferPackageJson, TransferApiReport, TransferDeprecation } from './transfer-package-types.js';
export { handleTransferIsServer as transferIsServer, renderTransferListToString, createTransferListCore } from './transfer-package-core.js';
export { handleTransferInstanceTracker as transferInstanceTracker, handleTransferVModel as transferVModel, handleTransferValueAccessor as transferValueAccessor, handleTransferBind as transferBind, handleTransferSolidComponent as transferSolidComponent, handleDefineWarTransferList as defineWarTransferList, handleInstallTransferGlobal as installTransferGlobal, handleTransferAdoptStyles as transferAdoptStyles } from './transfer-package-bindings.js';
export { handleTransferSri as transferSri, handleTransferSriManifest as transferSriManifest, handleTransferExportsCheck as transferExportsCheck, handleTransferSideEffectsCheck as transferSideEffectsCheck, handleTransferBudgetCheck as transferBudgetCheck, handleTransferDependencyAudit as transferDependencyAudit, handleTransferPeerAudit as transferPeerAudit, handleTransferSourceAudit as transferSourceAudit, handleTransferLicenseBanner as transferLicenseBanner, handleTransferHasBanner as transferHasBanner, handleTransferApiDiff as transferApiDiff, handleTransferSemverGate as transferSemverGate, handleTransferCanRemove as transferCanRemove, createTransferDeprecations } from './transfer-package-audits.js';
/** Counts network calls made while the callback runs. */
export async function transferNetworkAudit(
  run: () => Promise<void> | void,
): Promise<number> {
  const g = globalThis as unknown as Record<string, unknown>;
  let calls = 0;
  const saved = {
    fetch: g['fetch'],
    beacon: (g['navigator'] as Record<string, unknown> | undefined)?.[
      'sendBeacon'
    ],
    xhr: g['XMLHttpRequest'],
  };
  g['fetch'] = () => {
    calls++;
    return Promise.reject(new Error('network'));
  };
  g['XMLHttpRequest'] = class {
    constructor() {
      calls++;
    }
  };
  const nav = g['navigator'] as Record<string, unknown> | undefined;
  if (nav) nav['sendBeacon'] = () => (calls++, false);
  try {
    await run();
  } finally {
    g['fetch'] = saved.fetch;
    g['XMLHttpRequest'] = saved.xhr;
    if (nav) nav['sendBeacon'] = saved.beacon;
  }
  return calls;
}
