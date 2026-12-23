import type { WarInPlaceEditor } from './war-in-place-editor.js';

/** Editors that share a `group`, by group name. */
export const EDITOR_GROUPS = new Map<string, Set<WarInPlaceEditor>>();
