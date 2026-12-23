import type { WarSplitter } from './war-splitter.js';

/** Shared map of linked WarSplitter groups synced across instances. */
export const SPLITTER_LINKS = new Map<string, Set<WarSplitter>>();
