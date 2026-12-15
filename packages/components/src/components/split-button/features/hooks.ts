/**
 * Callbacks for tracking and action results.
 * Roadmap IDs: none in source (trackHook, actionCompleteHook, actionErrorHook).
 */
import type {
  WarSplitButton,
  WarSplitButtonTrackDetail,
} from '../war-split-button.js';

export const track = (h: WarSplitButton, d: WarSplitButtonTrackDetail) =>
  h.trackHook?.(d);
export const failed = (h: WarSplitButton, id: string, e: unknown) =>
  h.actionErrorHook?.(id, e);
export const completed = (h: WarSplitButton, id: string) =>
  h.actionCompleteHook?.(id);
