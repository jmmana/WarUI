import { WarKitElement } from '../../base/war-kit-element.js';

/** Private state shared by every part of the in-place editor. */
export abstract class InPlaceEditorBaseState extends WarKitElement {
  protected draft: unknown = '';

  private errors: string[] = [];

  private warnings: string[] = [];

  private validating = false;

  private feedback = '';

  private revealed = false;

  private pendingSaves: unknown[] = [];

  private undoStack: unknown[] = [];

  private redoStack: unknown[] = [];

  private audit: { value: unknown; at: number }[] = [];

  private lastSaved: unknown;

  private lastAction: (() => void) | null = null;

  private hasConflict = false;

  private abort: AbortController | undefined;

  private lookup: string[] = [];

  private focusPending = false;

  private draftReady = false;

  private undoneAt = 0;

  private cleanups: (() => void)[] = [];

  private confirming = false;

  private seq = 0;

  /** The text of the last live message, for tests. */
  lastAnnouncement = '';
}
