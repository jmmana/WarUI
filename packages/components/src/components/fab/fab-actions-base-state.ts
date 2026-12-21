import type { WarFab } from './war-fab.js';
import { ariaKeyShortcuts, detectPlatform } from '../../controllers/platform.js';

export const PERSIST_KEY = /^[\w.:-]{1,100}$/;


/** What a FAB activation is about; passed to `actionHandler` with an abort signal. */
export interface WarFabActionContext {
  /** `primary` for the button itself, otherwise the action id. */
  id: string;
  label: string;
  source: 'primary' | 'action';
  /** Aborted when the FAB is removed or the action times out. */
  signal: AbortSignal;
}


export type WarFabActionHandler = (context: WarFabActionContext) => unknown;


export type WarFabPermissionResult =
  boolean | { allowed: boolean; reason?: string; hidden?: boolean };


export type WarFabPermissionCheck = (
  permission: string,
) => WarFabPermissionResult | Promise<WarFabPermissionResult>;


export type WarFabPermissionState = 'allowed' | 'denied' | 'pending';


/** An element `opens` can drive. */
export interface Linked extends HTMLElement {
  open?: boolean;
  showModal?: () => void;
  show?: () => void;
}


export type Target = Omit<WarFabActionContext, 'signal'>;


export function isThenable<T = unknown>(value: unknown): value is Promise<T> {
  return typeof (value as PromiseLike<T> | null)?.then === 'function';
}

/** Holds the pending, permission and shortcut state of the fab actions controller. */
export abstract class FabActionsStateBase {

  /** Implemented by a later class of the chain. */
  protected abstract commit(): void;

  /** Implemented by a later class of the chain. */
  protected abstract readonly handleShortcut: (event: KeyboardEvent) => void;
  pending = false;

  failed: 'failed' | 'timedOut' | undefined;

  confirming: (Target & { message: string }) | undefined;

  undoable: Target | undefined;

  permission: WarFabPermissionState = 'allowed';

  permissionReason = '';

  permissionHidden = false;

  protected last: Target | undefined;

  protected abort: AbortController | undefined;

  protected undoTimer: unknown;

  protected permissionRun = 0;

  protected listening = false;


  constructor(protected readonly host: WarFab) {
    host.addController(this);
  }


  hostConnected(): void {
    this.listen(Boolean(this.host.shortcut));
  }


  hostDisconnected(): void {
    this.listen(false);
    this.abort?.abort();
    this.abort = undefined;
    this.pending = false;
    this.confirming = undefined;
    this.commit();
  }


  listen(on: boolean): void {
    if (on === this.listening) return;
    this.listening = on;
    const doc = this.host.ownerDocument;
    if (on) doc.addEventListener('keydown', this.handleShortcut);
    else doc.removeEventListener('keydown', this.handleShortcut);
  }


  /** The `aria-keyshortcuts` value of `shortcut`, or nothing when invalid. */
  get ariaShortcut(): string | undefined {
    const shortcut = this.host.shortcut;
    if (!shortcut) return undefined;
    try {
      return ariaKeyShortcuts(
        shortcut,
        detectPlatform(this.host.ownerDocument.defaultView),
      );
    } catch {
      return undefined;
    }
  }
}
