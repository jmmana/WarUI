import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { WarAvatarErrorReason, WarAvatarState } from './avatar-constants.js';
import {
  applyFailureReset,
  applyResolvedReset,
  hasRecentFailure,
  isSafeImageSource,
  isSafeSrcset,
  setFailure,
  resolveCached,
  resolveSprite,
} from './avatar-helpers.js';
import type { WarAvatarSprite } from './avatar-helpers.js';
import type { AvatarHost } from './avatar-host.js';
import type { WarAvatarErrorDetail } from './avatar-types.js';
import type { WarAvatar } from './war-avatar.js';

/** Computes state for WarAvatar. */
export function getState(host: AvatarHost): WarAvatarState {
  return host.phase;
}

/** Computes loading for WarAvatar. */
export function isLoading(host: AvatarHost): boolean {
  return host.phase === 'loading';
}

/** Executes refresh for WarAvatar. */
export function loadResolvedSource(host: AvatarHost): void {
  const key = getSourceKey(host);
  if (key) applyFailureReset(key);
  if (typeof host.resolver === 'function' && host.identity) {
    applyResolvedReset(host.resolver, host.identity);
  }
  host.failedTiles = new Set();
  host.attempt += 1;
}

/** Executes retry for WarAvatar. */
export function applyRetry(host: AvatarHost): void {
  host.refresh();
}

/** Executes flush for WarAvatar. */
export function emitPendingEvents(host: AvatarHost): void {
  const events = host.pending;
  host.pending = [];
  for (const [type, detail] of events) {
    try {
      host.emit(type, detail);
    } catch (error) {
      if ((host.constructor as unknown as typeof WarAvatar).development || isDevMode()) {
        devWarn(
          'war-avatar',
          `a war-${type} listener threw: ${String(error)}`,
          true,
        );
      }
    }
  }
}

/** Executes stopTimer for WarAvatar. */
export function closeTimer(host: AvatarHost): void {
  if (host.timer !== undefined) clearTimeout(host.timer);
  host.timer = undefined;
}

/** Executes sourceKey for WarAvatar. */
export function getSourceKey(host: AvatarHost): string | undefined {
  return (
    host.src?.trim() || host.resolvedSrc || host.srcset?.trim() || undefined
  );
}

/** Executes fail for WarAvatar. */
export function applyFailure(host: AvatarHost, src: string, reason: WarAvatarErrorReason): void {
  host.phase = 'error';
  host.pending.push([
    'error',
    { src, reason } satisfies WarAvatarErrorDetail,
  ]);
}

/** Executes begin for WarAvatar. */
export function loadSource(host: AvatarHost): void {
  host.token += 1;
  const token = host.token;
  host.resolvedSrc = undefined;
  host.activeSprite = undefined;
  host.isPlaceholderShown = false;
  host.isTimerDirty = true;
  if (host.anonymous || host.tiles.length) {
    host.phase = 'idle';
    return;
  }
  const direct = host.src?.trim();
  const set = host.srcset?.trim();
  if (direct || set) {
    host.applySource(direct, set);
    return;
  }
  if (host.sprite !== undefined && host.sprite !== null) {
    const tile = resolveSprite(host.sprite, host.index);
    if (!tile) {
      const raw = (host.sprite as Partial<WarAvatarSprite>).src;
      host.applyFailure(typeof raw === 'string' ? raw : '', 'sprite');
      return;
    }
    host.activeSprite = tile;
    host.resolvedSrc = tile.src;
    host.applySource(tile.src, undefined);
    return;
  }
  const identity = host.identity?.trim();
  if (host.resolver && identity) {
    loadResolvedIdentity(host, token, identity);
    return;
  }
  host.phase = 'idle';
}

/** Resolves the image URL for an identity through the resolver and applies it. */
function loadResolvedIdentity(host: AvatarHost, token: number, identity: string): void {
  host.phase = 'loading';
  const resolver = host.resolver!;
  void resolveCached(resolver, identity, {
    ttl: (host.constructor as unknown as typeof WarAvatar).resolverTtl,
  }).then(
    (url) => {
      if (token !== host.token) return;
      if (!url) {
        host.phase = 'idle';
        return;
      }
      host.resolvedSrc = url;
      host.applySource(url, undefined);
    },
    () => {
      if (token !== host.token) return;
      host.applyFailure(identity, 'resolver');
    },
  );
}

/** Executes useSource for WarAvatar. */
export function applySource(host: AvatarHost, src: string | undefined, srcset: string | undefined): void {
  const key = src || srcset || '';
  if ((src && !isSafeImageSource(src)) || (srcset && !isSafeSrcset(srcset))) {
    host.applyFailure(key, 'invalid-src');
    return;
  }
  if (hasRecentFailure(key)) {
    host.applyFailure(key, 'cached');
    return;
  }
  host.phase = 'loading';
}

/** Executes moveSprite for WarAvatar. */
export function applySpriteMove(host: AvatarHost): boolean {
  if (
    host.phase !== 'loaded' ||
    !host.activeSprite ||
    host.src?.trim() ||
    host.srcset?.trim()
  ) {
    return false;
  }
  const tile = resolveSprite(host.sprite, host.index);
  if (!tile || tile.src !== host.activeSprite.src) return false;
  host.activeSprite = tile;
  return true;
}

/** Handles handleLoad callback for WarAvatar. */
export function handleLoad(host: AvatarHost, event: Event): void {
  const image = event.target as HTMLImageElement;
  host.phase = 'loaded';
  host.pending.push([
    'load',
    { src: image.currentSrc || image.getAttribute('src') || '' },
  ]);
}

/** Handles handleError callback for WarAvatar. */
export function handleError(host: AvatarHost, event: Event): void {
  const image = event.target as HTMLImageElement;
  const src =
    image.currentSrc || image.getAttribute('src') || getSourceKey(host) || '';
  const key = getSourceKey(host);
  if (key) setFailure(key);
  host.applyFailure(src, 'load');
}
