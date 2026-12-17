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
const BUILTIN_FORMAT_NAMES = ['pdf', 'png', 'jpeg', 'gif', 'webp', 'avif', 'tiff', 'svg', 'text', 'markdown'];

/** Resolves conflicts between declared and sniffed formats according to conflictPolicy. */
function resolveFormatConflict(input: DetectInput, signals: Record<WarDocumentViewerDetectionSignal, string | null>, considered: FormatDecision['considered'], first: { signal: WarDocumentViewerDetectionSignal; format: string | null }, sniffedIn: string | null, sniffOn: boolean, weakText: boolean): FormatDecision {
  let sniffed = sniffedIn;
  const declared = signals.explicit ?? signals.mime ?? signals.extension;
  let { format, signal } = first as {
    format: string;
    signal: WarDocumentViewerDetectionSignal;
  };
  let mismatch: FormatDecision['mismatch'] = null;
  const textLike = (f: string): boolean => f === 'text' || f === 'markdown';
  const blind =
    sniffed === null && sniffOn && BUILTIN_FORMAT_NAMES.includes(declared ?? '');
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

/** Executes decideFormat. */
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
  return resolveFormatConflict(input, signals, considered, first, sniffed, sniffOn, weakText);
}

/** Executes checkPolicy. */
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
