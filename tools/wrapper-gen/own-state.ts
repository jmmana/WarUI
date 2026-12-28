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

/** Lists the element appends to itself; writing the same one again drops that. */
const APPENDED_LISTS: Record<string, string> = { 'war-chat': 'messages' };

/** The runtime helper that writes one property of an element. */
export const getSyncHelper = (tag: string, name: string): string =>
  APPENDED_LISTS[tag] === name ? 'syncListProp' : 'syncProp';

/** The import of the runtime helpers the generated wrappers share. */
export const renderSyncImport = (tag: string): string =>
  `import { ${tag in APPENDED_LISTS ? 'syncListProp, ' : ''}syncProp } from '@warlockcode/warui-core/sync-prop';`;
