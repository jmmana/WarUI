export type { TransferCoreKey, TransferItem, TransferRowKey, TransferCoreOptions, TransferCoreState, TransferCoreModule, TransferCore } from './transfer-package-core.js';
export { getTransferIsServer as transferIsServer, renderTransferListToString, createTransferListCore } from './transfer-package-core.js';
export { getTransferInstanceTracker as transferInstanceTracker, getTransferVModel as transferVModel, getTransferValueAccessor as transferValueAccessor, getTransferBind as transferBind, getTransferSolidComponent as transferSolidComponent, createWarTransferListDefinition as defineWarTransferList, applyTransferGlobal as installTransferGlobal } from './transfer-package-bindings.js';
export type { TransferPackageJson } from './transfer-package-audits.js';
export { getTransferSri as transferSri, getTransferSriManifest as transferSriManifest, getTransferExportsCheck as transferExportsCheck, getTransferSideEffectsCheck as transferSideEffectsCheck, getTransferBudgetCheck as transferBudgetCheck, getTransferDependencyAudit as transferDependencyAudit, getTransferPeerAudit as transferPeerAudit, getTransferSourceAudit as transferSourceAudit } from './transfer-package-audits.js';
export type { TransferApiReport, TransferDeprecation } from './transfer-package-release.js';
export { getTransferLicenseBanner as transferLicenseBanner, getTransferHasBanner as transferHasBanner, getTransferApiDiff as transferApiDiff, getTransferSemverGate as transferSemverGate, getTransferCanRemove as transferCanRemove, createTransferDeprecations } from './transfer-package-release.js';
export { getTransferAdoptStyles as transferAdoptStyles } from './transfer-package-styles.js';

/** Counts network calls made while the callback runs. */
export async function getTransferNetworkAudit(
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
export { getTransferNetworkAudit as transferNetworkAudit };
