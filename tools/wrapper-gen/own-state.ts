/**
 * Events that report the open state of the element that fires them. Nested
 * overlays bubble the same names, so a wrapper only reports those of its own
 * host. Every other event may be delegated from children and passes through.
 */
const OWN_STATE_EVENT =
  /^war-((before-|after-)?(open|close|show|hide)(-change|-request)?|opening|shown|dismiss|dismiss-attempt)$/;

/** Whether a wrapper must ignore this event when a nested element fires it. */
export const isOwnStateEvent = (name: string): boolean =>
  OWN_STATE_EVENT.test(name);

/** The import of the runtime helper the generated wrappers share. */
export const SYNC_PROP_IMPORT =
  "import { syncProp } from '@warlockcode/warui-core/sync-prop';";
