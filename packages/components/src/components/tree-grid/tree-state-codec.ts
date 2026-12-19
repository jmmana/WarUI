import type { TreeGridState, TreeSetStateResult } from './tree-state-types.js';

export const treeEncodeState = (state: unknown): string => {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export const treeDecodeState = (text: string): TreeGridState => {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)) as TreeGridState;
};


/** Creates the result of a setState call with its warnings list. */
export function createSetStateResult() {
  const warnings: string[] = [];
  const result: TreeSetStateResult = {
    applied: [],
    ignoredColumns: [],
    pending: false,
    warnings,
  };
  return { warnings, result };
}


/** Reads the schema version of a saved state. */
export function getStateVersion(state: TreeGridState) {
  return (state as { version?: number; }).version ??
    (state as { schemaVersion?: number; }).schemaVersion ??
    0;
}
