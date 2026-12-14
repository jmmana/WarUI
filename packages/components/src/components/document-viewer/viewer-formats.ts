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
export interface FormatDecision {
  format: string;
  signal: WarDocumentViewerDetectionSignal;
  mismatch: { declared: string; sniffed: string } | null;
  considered: {
    signal: WarDocumentViewerDetectionSignal;
    format: string | null;
  }[];
}

export interface DetectInput {
  bytes: Uint8Array;
  mimeType: string;
  fileName: string;
  explicit: string;
  detection: WarDocumentViewerDetection;
  decoders: readonly WarDocumentViewerDecoder[];
}

const EXTENSION = /\.([A-Za-z0-9]+)$/;

/** Decides the format from the explicit hint, the content, the MIME type and the extension. */
export function decideFormat(input: DetectInput): FormatDecision {
  const order = input.detection.order ?? [
    'explicit',
    'sniff',
    'mime',
    'extension',
  ];
  const sniffOn = input.detection.sniff !== false;
  const window = input.detection.sniffBytes ?? 4096;
  const sniffedRaw = sniffOn
    ? detectFormat(input.bytes.subarray(0, window)).format
    : 'unknown';
  let sniffed: string | null = sniffedRaw === 'unknown' ? null : sniffedRaw;
  if (sniffOn && (sniffed === null || sniffed === 'text')) {
    const custom = input.decoders.find((d) => d.detect?.(input.bytes));
    if (custom) sniffed = custom.formats[0] ?? sniffed;
  }
  const signals: Record<WarDocumentViewerDetectionSignal, string | null> = {
    explicit: input.explicit
      ? (formatFromHint(input.explicit) ?? input.explicit)
      : null,
    sniff: sniffed,
    mime: input.mimeType ? formatFromHint(input.mimeType) : null,
    extension: EXTENSION.test(input.fileName)
      ? formatFromHint(EXTENSION.exec(input.fileName)![1]!)
      : null,
  };
  const considered = order.map((signal) => ({
    signal,
    format: signals[signal],
  }));
  let first = considered.find((c) => c.format !== null);
  let weakText = false;
  if (first?.format === 'text' && first.signal === 'sniff') {
    const better = considered.find(
      (c) => c.signal !== 'sniff' && c.format !== null,
    );
    if (better) {
      first = better;
      weakText = better.format !== 'text';
    }
  }
  if (!first)
    return { format: 'unknown', signal: 'sniff', mismatch: null, considered };
  const declared = signals.explicit ?? signals.mime ?? signals.extension;
  let { format, signal } = first as {
    format: string;
    signal: WarDocumentViewerDetectionSignal;
  };
  let mismatch: FormatDecision['mismatch'] = null;
  const textLike = (f: string): boolean => f === 'text' || f === 'markdown';
  const builtInName = [
    'pdf',
    'png',
    'jpeg',
    'gif',
    'webp',
    'avif',
    'tiff',
    'svg',
    'text',
    'markdown',
  ];
  const blind =
    sniffed === null && sniffOn && builtInName.includes(declared ?? '');
  if (blind) sniffed = 'unknown';
  if (
    first.signal !== 'explicit' &&
    !weakText &&
    sniffed &&
    declared &&
    sniffed !== declared &&
    !(textLike(sniffed) && textLike(declared))
  ) {
    mismatch = { declared, sniffed };
    const policy = input.detection.conflictPolicy ?? 'trust-content';
    if (policy === 'reject')
      throw new WarDocumentViewerError(
        'format',
        `The content looks like ${sniffed} but is declared as ${declared}.`,
        { subtype: 'mismatch' },
      );
    if (policy === 'trust-content') {
      format = sniffed;
      signal = 'sniff';
    } else {
      format = declared;
      signal =
        (['explicit', 'mime', 'extension'] as const).find(
          (s) => signals[s] === declared,
        ) ?? signal;
    }
  }
  return { format, signal, mismatch, considered };
}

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
export function checkPolicy(
  policy: WarDocumentViewerPolicy,
  facts: { format?: string; bytes?: number; pixels?: number; pages?: number },
): void {
  const fail = (rule: string, message: string): never => {
    throw new WarDocumentViewerError('too-large', message, {
      subtype: `policy:${rule}`,
    });
  };
  if (
    policy.maxBytes &&
    facts.bytes !== undefined &&
    facts.bytes > policy.maxBytes
  )
    fail('maxBytes', `The file is larger than ${policy.maxBytes} bytes.`);
  if (
    policy.allowedFormats?.length &&
    facts.format !== undefined &&
    !policy.allowedFormats.includes(facts.format)
  )
    throw new WarDocumentViewerError(
      'unsupported-type',
      `Format ${facts.format} is not allowed.`,
      {
        subtype: 'policy:allowedFormats',
      },
    );
  if (
    policy.maxPixels &&
    facts.pixels !== undefined &&
    facts.pixels > policy.maxPixels
  )
    fail('maxPixels', `The image has more than ${policy.maxPixels} pixels.`);
  if (
    policy.maxPages &&
    facts.pages !== undefined &&
    facts.pages > policy.maxPages
  )
    fail('maxPages', `The document has more than ${policy.maxPages} pages.`);
}

/** Runs a task under a decode time limit. */
export async function withDecodeTimeout<T>(
  ms: number | undefined,
  task: () => Promise<T>,
): Promise<T> {
  if (!ms || ms <= 0) return task();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () =>
        reject(
          new WarDocumentViewerError('timeout', 'Decoding took too long.', {
            subtype: 'policy:decodeTimeoutMs',
          }),
        ),
      ms,
    );
  });
  try {
    return await Promise.race([task(), limit]);
  } finally {
    clearTimeout(timer);
  }
}

/** Collects timed phases of a load for the diagnostics panel. */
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

/** Runs the conformance checks against a decoder and sample files. */
export async function runDecoderConformance(
  decoder: WarDocumentViewerDecoder,
  fixtures: { valid: Uint8Array; corrupt: Uint8Array },
): Promise<WarDocumentViewerConformanceResult[]> {
  const results: WarDocumentViewerConformanceResult[] = [];
  const check = async (
    name: string,
    spec: string,
    run: () => Promise<string | null> | string | null,
  ): Promise<void> => {
    try {
      const problem = await run();
      results.push({
        name,
        passed: problem === null,
        message: problem ?? 'ok',
        spec,
      });
    } catch (error) {
      results.push({
        name,
        passed: false,
        message: error instanceof Error ? error.message : String(error),
        spec,
      });
    }
  };
  const info = (
    bytes: Uint8Array,
  ): { bytes: Uint8Array; info: WarDocumentViewerInfo } => ({
    bytes,
    info: {
      format: decoder.formats[0] ?? 'unknown',
      mimeType: '',
      fileName: 'fixture',
      fileSize: bytes.byteLength,
      pageCount: 0,
      loadMode: 'memory',
      encrypted: false,
    },
  });
  const open = async (
    bytes: Uint8Array,
    signal?: AbortSignal,
  ): Promise<WarDocumentViewerDocumentHandle> => {
    if (decoder.open)
      return decoder.open(info(bytes), signal ? { signal } : {});
    const decoded = await decoder.decode!(info(bytes), {});
    return {
      pageCount: decoded.pageCount,
      getPage: () =>
        Promise.resolve({ render: (host) => decoded.render(host) }),
      dispose: () => decoded.dispose?.(),
    };
  };
  await check(
    'declares a name and at least one format',
    'decoder-interface#definition',
    () =>
      decoder.name && decoder.formats.length
        ? null
        : 'name and formats are required',
  );
  await check(
    'opens a valid file with at least one page',
    'decoder-interface#open',
    async () => {
      const handle = await open(fixtures.valid);
      const ok = handle.pageCount >= 1;
      handle.dispose();
      return ok ? null : 'pageCount must be 1 or more';
    },
  );
  await check(
    'renders page one into a host',
    'decoder-interface#render',
    async () => {
      const handle = await open(fixtures.valid);
      const host = document.createElement('div');
      const page = await handle.getPage(0);
      await page.render?.(host);
      handle.dispose();
      return host.childNodes.length > 0
        ? null
        : 'render() must add content to the host';
    },
  );
  await check(
    'rejects a corrupt file with an error',
    'decoder-interface#errors',
    async () => {
      try {
        const handle = await open(fixtures.corrupt);
        handle.dispose();
        return 'a corrupt file must throw';
      } catch {
        return null;
      }
    },
  );
  await check(
    'can be disposed twice',
    'decoder-interface#dispose',
    async () => {
      const handle = await open(fixtures.valid);
      handle.dispose();
      handle.dispose();
      return null;
    },
  );
  await check(
    'honours an aborted signal',
    'decoder-interface#cancellation',
    async () => {
      const controller = new AbortController();
      controller.abort();
      try {
        const handle = await open(fixtures.valid, controller.signal);
        handle.dispose();
        return decoder.open
          ? 'open() must reject when the signal is aborted'
          : null;
      } catch {
        return null;
      }
    },
  );
  return results;
}
