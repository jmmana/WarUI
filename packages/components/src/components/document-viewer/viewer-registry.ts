import { detectFormat, formatFromHint } from './viewer-format.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerDetection,
  type WarDocumentViewerDetectionSignal,
  type WarDocumentViewerDiagnosticEntry,
  type WarDocumentViewerDocumentHandle,
  type WarDocumentViewerInfo,
  type WarDocumentViewerPolicy,
} from './viewer-types.js';

/** The outcome of format detection. */
/** A set of decoders with priority rules. Built-ins are always last. */
export class WarDocumentViewerRegistry {
  #list: { decoder: WarDocumentViewerDecoder; order: number }[] = [];
  #counter = 0;
  constructor(public builtIns: readonly WarDocumentViewerDecoder[] = []) {}

  /** Adds a decoder; an existing decoder of the same name needs `override`. */
  register(
    decoder: WarDocumentViewerDecoder,
    options: { override?: boolean } = {},
  ): void {
    const index = this.#list.findIndex((e) => e.decoder.name === decoder.name);
    if (index >= 0) {
      if (!options.override)
        throw new Error(
          `A decoder named ${decoder.name} is already registered.`,
        );
      this.#list.splice(index, 1);
    }
    this.#list.push({ decoder, order: this.#counter });
    this.#counter += 1;
  }

  unregister(name: string): boolean {
    const index = this.#list.findIndex((e) => e.decoder.name === name);
    if (index < 0) return false;
    this.#list.splice(index, 1);
    return true;
  }

  /** Decoders in the order they are tried, built-ins last. */
  getDecoders(): WarDocumentViewerDecoder[] {
    const custom = [...this.#list]
      .sort(
        (a, b) =>
          (b.decoder.priority ?? 0) - (a.decoder.priority ?? 0) ||
          a.order - b.order,
      )
      .map((e) => e.decoder);
    return [...custom, ...this.builtIns];
  }

  find(format: string): WarDocumentViewerDecoder | undefined {
    return this.getDecoders().find((d) => d.formats.includes(format));
  }
}

/** Throws a typed error when a file breaks the policy. */
