import { sanitizeMs, leaveGroup, joinGroup, peersOf } from './skeleton-loading.js';
import { getSkeletonHost } from './skeleton-host.js';
import { SkeletonBaseDiagnostics } from './skeleton-base-diagnostics.js';

/** Show, hide, timers, announcement and group sync of the skeleton. */
export abstract class SkeletonBaseReveal extends SkeletonBaseDiagnostics {
  private announceDone(): void {
    const host = getSkeletonHost(this);
    if (!host.announceComplete) return;
    const label = this.completeText;
    this.clearAnnounce();
    host.announcement = label;
    host.announceTimer = setTimeout(() => {
      host.announceTimer = undefined;
      host.announcement = '';
    }, 1000);
  }


  /** Clear announce, run by the default mount. @exception default-path */
  private clearAnnounce(): void {
    const host = getSkeletonHost(this);
    clearTimeout(host.announceTimer);
    host.announceTimer = undefined;
    host.announcement = '';
  }


  /** Decides whether placeholders show, wait for `delay` or are held by `min-duration`. @exception default-path */
  private reconcile(): void {
    const host = getSkeletonHost(this);
    if (host.loading) {
      this.clearHold();
      if (host.shown) {
        host.shownAt = Date.now();
        return;
      }
      if (host.delayTimer !== undefined) return;
      const delay = sanitizeMs(host.delay);
      if (delay === 0) this.show();
      else
        host.delayTimer = setTimeout(() => {
          host.delayTimer = undefined;
          if (host.loading) this.show();
        }, delay);
      return;
    }
    this.clearDelay();
    if (!host.shown) return;
    const wait = sanitizeMs(host.minDuration) - (Date.now() - host.shownAt);
    if (wait > 0) {
      this.clearHold();
      host.holdTimer = setTimeout(() => {
        host.holdTimer = undefined;
        this.hide();
      }, wait);
    } else this.hide();
  }


  /** Show, run by the default mount. @exception default-path */
  private show(): void {
    const host = getSkeletonHost(this);
    this.clearAnnounce();
    this.clearFade();
    host.revealing = false;
    host.shownAt = Date.now();
    host.shown = true;
  }


  private hide(): void {
    const host = getSkeletonHost(this);
    host.shown = false;
    this.announceDone();
    const fade = this.effectiveFadeDuration;
    if (fade <= 0) return;
    host.revealing = true;
    host.fadeTimer = setTimeout(() => {
      host.fadeTimer = undefined;
      host.revealing = false;
    }, fade);
  }


  /** Clear delay, run by the default mount. @exception default-path */
  private clearDelay(): void {
    const host = getSkeletonHost(this);
    clearTimeout(host.delayTimer);
    host.delayTimer = undefined;
  }


  /** Clear hold, run by the default mount. @exception default-path */
  private clearHold(): void {
    const host = getSkeletonHost(this);
    clearTimeout(host.holdTimer);
    host.holdTimer = undefined;
  }


  /** Clear fade, run by the default mount. @exception default-path */
  private clearFade(): void {
    const host = getSkeletonHost(this);
    clearTimeout(host.fadeTimer);
    host.fadeTimer = undefined;
  }


  /** Clear timers, run by the default mount. @exception default-path */
  private clearTimers(): void {
    this.clearDelay();
    this.clearHold();
    this.clearFade();
    this.clearAnnounce();
  }


  private syncGroup(): void {
    const host = getSkeletonHost(this);
    const name = host.group?.trim() || undefined;
    if (host.joinedGroup === name) return;
    if (host.joinedGroup) leaveGroup(host.joinedGroup, this);
    host.joinedGroup = name;
    if (name) joinGroup(name, this);
  }


  /** Copies a user-driven `loading` change to the other members of the group. */
  private propagate(): void {
    const host = getSkeletonHost(this);
    if (host.fromGroup) {
      host.fromGroup = false;
      return;
    }
    if (!host.joinedGroup) return;
    for (const peer of peersOf(host.joinedGroup, this)) {
      const target = getSkeletonHost(peer);
      if (target.loading === host.loading) continue;
      target.fromGroup = true;
      target.loading = host.loading;
    }
  }
}
