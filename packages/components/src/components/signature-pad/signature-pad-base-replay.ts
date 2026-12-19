import { strokeLength } from './signature-model.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseExport } from './signature-pad-base-export.js';

/** Replay, state and text summary of the signature pad. */
export abstract class SignaturePadBaseReplay extends SignaturePadBaseExport {
  /** Draws the signature again, stroke by stroke, with its timing. */
  replay(speed = 1): void {
    const host = getSignaturePadHost(this);
    host.replaying = 0;
    const step = () => {
      if (host.replaying === null) return;
      const total = host.strokes.reduce((n, s) => n + s.points.length, 0);
      if (host.replaying >= total) {
        host.replaying = null;
        this.requestUpdate();
        return;
      }
      host.replaying += 1;
      this.requestUpdate();
      this.later('replay', step, 16 / speed);
    };
    step();
  }


  pause(): void {
    this.cancelLater('replay');
  }


  /** Points shown while replaying, or null. */
  get replayed(): number | null {
    const host = getSignaturePadHost(this);
    return host.replaying;
  }


  getState() {
    const host = getSignaturePadHost(this);
    return {
      strokes: host.strokes.length,
      length: this.inkLength,
      empty: this.isEmpty(),
      dirty: host.dirty,
      touched: host.touched,
      tool: host.tool,
      mode: host.mode,
    };
  }


  override asText(): string[] {
    const host = getSignaturePadHost(this);
    return host.strokes.map((s, i) =>
      this.text('signatureStroke', {
        index: i + 1,
        count: host.strokes.length,
        points: s.points.length,
        length: Math.round(strokeLength(s)),
      }),
    );
  }
}
