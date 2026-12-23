/**
 * Page shortcut of the button: parsing, claiming and conflict reports.
 * Roadmap IDs: none in source (shortcut).
 */
import {
  claimShortcut,
  matchesShortcut,
  parseShortcut,
  shortcutId,
} from '../icon-button-shortcut-keys.js';

/** What the shortcut needs from its button. */
export interface ShortcutHost {
  shortcut: string | undefined;
  ownerDocument: Document;
  blocked(): boolean;
  press(): void;
  report(detail: {
    shortcut: string | undefined;
    reason: 'invalid' | 'duplicate';
  }): void;
}

interface Claim {
  release?: () => void;
  owners?: readonly object[];
  synced?: string;
}
const claims = new WeakMap<object, Claim>();
const claimOf = (host: object): Claim => {
  let claim = claims.get(host);
  if (!claim) claims.set(host, (claim = {}));
  return claim;
};

export function release(owner: object): void {
  const claim = claimOf(owner);
  claim.release?.();
  claim.release = undefined;
  claim.owners = undefined;
}

/** Claims the shortcut; reports invalid or duplicate shortcuts. */
export function sync(owner: object, host: ShortcutHost, force = false): void {
  const claim = claimOf(owner);
  if (!force && host.shortcut === claim.synced) return;
  release(owner);
  claim.synced = host.shortcut;
  const parsed = parseShortcut(host.shortcut);
  if (host.shortcut && !parsed) {
    host.report({ shortcut: host.shortcut, reason: 'invalid' });
    return;
  }
  if (!parsed) return;
  const taken = claimShortcut(host.ownerDocument, shortcutId(parsed), owner);
  claim.owners = taken.owners;
  claim.release = taken.release;
  if (taken.owners.length > 1)
    host.report({ shortcut: host.shortcut, reason: 'duplicate' });
}

/** Handles a document key press: clicks the button when it matches. */
export function handle(
  owner: object,
  host: ShortcutHost,
  event: KeyboardEvent,
): void {
  const parsed = parseShortcut(host.shortcut);
  if (!parsed || !matchesShortcut(event, parsed)) return;
  const owners = claimOf(owner).owners;
  if (owners && owners[0] !== owner) return;
  const target = event.target as HTMLElement | null;
  const typing =
    !!target?.closest?.(
      'input,textarea,select,[contenteditable=""],[contenteditable="true"]',
    ) && !(parsed.ctrl || parsed.meta || parsed.alt);
  if (typing || host.blocked()) return;
  event.preventDefault();
  host.press();
}
