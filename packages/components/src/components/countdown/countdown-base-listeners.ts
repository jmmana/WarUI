import { getCountdownHost } from './countdown-host.js';
import { parseSpan } from './countdown-time.js';
import { CountdownBaseRender } from './countdown-base-render.js';

/** Document and element listeners the countdown binds while connected. */
export abstract class CountdownBaseListeners extends CountdownBaseRender {
  /** Pauses and resumes the countdown when the page is hidden or shown. @exception default-path */
  protected bindVisibility(): void {
    const host = getCountdownHost(this);
    const doc = this.ownerDocument;
    const onVisible = (): void => {
      if (doc.visibilityState === 'hidden') {
        if (host.pauseWhenHidden && host.current === 'running') {
          host.hiddenPause = true;
          this.pause();
        }
        return;
      }
      if (host.hiddenPause) {
        host.hiddenPause = false;
        this.resume();
      } else host.refresh();
    };
    doc.addEventListener('visibilitychange', onVisible);
    this.disposables.add(() => {
      doc.removeEventListener('visibilitychange', onVisible);
      host.stopTimer();
    });
  }

  /** Restarts the countdown on user activity when `reset-on-activity` is set. @exception default-path */
  protected bindActivityReset(): void {
    const host = getCountdownHost(this);
    const doc = this.ownerDocument;
    const onActivity = (): void => {
      if (!host.resetOnActivity || host.current !== 'running') return;
      const now = Date.now();
      if (now - host.lastActivity < 1000) return;
      host.lastActivity = now;
      const warn = parseSpan(host.warningAt) ?? 0;
      if (host.remainingMs > warn) this.restart();
    };
    for (const name of ['pointerdown', 'keydown', 'scroll'])
      doc.addEventListener(name, onActivity, { passive: true });
    this.disposables.add(() => {
      for (const name of ['pointerdown', 'keydown', 'scroll'])
        doc.removeEventListener(name, onActivity);
    });
  }

  /** Keyboard shortcuts of the countdown. @exception default-path */
  protected bindKeyboard(): void {
    const host = getCountdownHost(this);
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && host.hintOpen) {
        host.hintOpen = false;
        return;
      }
      if (!host.keys || event.altKey || event.ctrlKey || event.metaKey) return;
      const k = event.key.toLowerCase();
      if (k === ' ' || k === 'enter') {
        event.preventDefault();
        if (host.current === 'running') this.pause();
        else this.start();
      } else if (k === 'r') {
        event.preventDefault();
        this.reset();
      } else if (k === 'i' || k === '?') {
        event.preventDefault();
        this.announceNow();
      } else if ((k === '+' || k === '-') && host.keyStep !== undefined) {
        const step = parseSpan(host.keyStep);
        if (step !== undefined) {
          event.preventDefault();
          this.add(k === '+' ? step : -step);
        }
      }
    };
    this.addEventListener('keydown', onKey);
    this.disposables.add(() => this.removeEventListener('keydown', onKey));
  }

  /** Opens the shortcut hint on hover and focus, and restores focus on disconnect. @exception default-path */
  protected bindFocusHint(): void {
    const host = getCountdownHost(this);
    const doc = this.ownerDocument;
    const open = (): void => {
      host.hintOpen = true;
    };
    const close = (): void => {
      host.hintOpen = false;
    };
    const focusIn = (): void => {
      host.hadFocus = true;
      open();
    };
    const focusOut = (): void => {
      host.hadFocus = false;
      close();
    };
    this.addEventListener('mouseenter', open);
    this.addEventListener('mouseleave', close);
    this.addEventListener('focusin', focusIn);
    this.addEventListener('focusout', focusOut);
    this.disposables.add(() => {
      this.removeEventListener('mouseenter', open);
      this.removeEventListener('mouseleave', close);
      this.removeEventListener('focusin', focusIn);
      this.removeEventListener('focusout', focusOut);
      clearTimeout(host.burstTimer);
      if (host.hadFocus && host.focusFallback) {
        try {
          doc.querySelector<HTMLElement>(host.focusFallback)?.focus();
        } catch {
          /* invalid selector: leave focus alone */
        }
      }
    });
  }

  /** Loads persisted state, schedules the start and releases channels on disconnect. @exception default-path */
  protected bindSync(): void {
    const host = getCountdownHost(this);
    host.persistLoaded = undefined;
    host.syncPersist();
    host.scheduleStart();
    this.disposables.add(() => {
      host.channel?.close();
      host.channel = undefined;
      clearTimeout(host.startTimer);
      host.observer?.disconnect();
    });
  }
}
