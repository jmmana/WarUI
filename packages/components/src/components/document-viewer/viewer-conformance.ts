import './viewer-format.js';
import { type WarDocumentViewerDiagnosticEntry } from './viewer-types.js';

/** The outcome of format detection. */
export class WarDocumentViewerDiagnostics {
  entries: WarDocumentViewerDiagnosticEntry[] = [];
  #mark = 0;
  constructor(
    readonly enabled: boolean,
    readonly redact: boolean,
    private readonly clock: () => number = () => Date.now(),
  ) {
    this.#mark = clock();
  }
  add(phase: string, detail: string): void {
    if (!this.enabled) return;
    const now = this.clock();
    this.entries.push({
      phase,
      detail: this.redact
        ? detail.replace(/[^\s:|,/()]{8,}/g, '[redacted]')
        : detail,
      ms: now - this.#mark,
    });
    this.#mark = now;
  }
  summarize(bytes: Uint8Array): string {
    const head = [...bytes.subarray(0, 8)]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
    return this.redact
      ? `${bytes.byteLength} bytes`
      : `${bytes.byteLength} bytes, starts ${head}`;
  }
}

/** One check of the decoder conformance kit. */
export interface WarDocumentViewerConformanceResult {
  name: string;
  passed: boolean;
  message: string;
  spec: string;
}
