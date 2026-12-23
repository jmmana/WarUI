import type { PinInputSnapshot } from './pin-input-runtime.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseText } from './pin-input-base-text.js';

/** Event log, state, diagnostics and feature loading of the pin input. */
export abstract class PinInputBaseDiagnostics extends PinInputBaseText {
  /** Content-free event log, filled while `log-events` is on. */
  get eventLog(): readonly string[] {
    const host = getPinInputHost(this);
    return [...host.log];
  }


  /** Message of the last verification failure. */
  get errorState(): string | undefined {
    const host = getPinInputHost(this);
    return host.lastError;
  }


  /** Runs `verify` again for the current code. */
  async retry(): Promise<void> {
    const host = getPinInputHost(this);
    if (!this.complete) return;
    host.state = 'idle';
    await host.runComplete(host.value);
  }


  /** Snapshot for tests; never contains the code. */
  getState(): PinInputSnapshot {
    const host = getPinInputHost(this);
    return {
      length: host.count,
      filled: host.chars.length,
      state: host.state,
      disabled: host.disabled || host.disabledByForm,
      readonly: host.readonly,
      lockedOut: this.lockedOut,
      complete: this.complete,
    };
  }


  /** Local diagnostics; nothing is sent anywhere. */
  diagnostics(): { renders: number; timer: boolean; history: number } {
    const host = getPinInputHost(this);
    return {
      renders: host.renders,
      timer: host.stopTimer !== undefined,
      history: host.past.length,
    };
  }


  /** Releases timers and history and removes the element. */
  destroy(): void {
    const host = getPinInputHost(this);
    host.past = [];
    host.future = [];
    host.log.length = 0;
    this.remove();
  }


  /** Loads rarely used helpers on demand; undefined if loading fails. */
  async loadFeature(name: 'testing' | 'theme'): Promise<unknown> {
    try {
      return name === 'testing'
        ? await import('./pin-input-testing.js')
        : await import('./pin-input-theme.js');
    } catch {
      return undefined;
    }
  }
}
