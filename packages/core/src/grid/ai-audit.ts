import { validateJson, type JsonSchema } from './command-schema.js';
import { sha256Hex } from './query-canonical.js';

export type AuditStage =
  'translate' | 'preview' | 'confirm' | 'reject' | 'execute' | 'deny';
export interface AuditEntry {
  readonly at: string;
  readonly stage: AuditStage;
  readonly origin: 'ai' | 'developer';
  readonly op?: string;
  readonly prompt?: string;
  readonly promptHash?: string;
  readonly promptLength?: number;
  readonly detail?: string;
}

/** Published schema of the exported audit file. */
export const auditJsonSchema: JsonSchema = {
  type: 'object',
  required: ['schema', 'version', 'entries'],
  additionalProperties: false,
  properties: {
    schema: { const: 'warui-ai-audit' },
    version: { const: 1 },
    entries: {
      type: 'array',
      items: {
        type: 'object',
        required: ['at', 'stage', 'origin'],
        additionalProperties: false,
        properties: {
          at: { type: 'string' },
          stage: {
            type: 'string',
            enum: [
              'translate',
              'preview',
              'confirm',
              'reject',
              'execute',
              'deny',
            ],
          },
          origin: { type: 'string', enum: ['ai', 'developer'] },
          op: { type: 'string' },
          prompt: { type: 'string' },
          promptHash: { type: 'string' },
          promptLength: { type: 'integer' },
          detail: { type: 'string' },
        },
      },
    },
  },
};

export interface AuditOptions {
  /** Disabled by default: nothing is recorded. */
  readonly enabled?: boolean;
  /** Keep a short hash and the length instead of the prompt text. */
  readonly redactPrompts?: boolean;
  readonly limit?: number;
  readonly now?: () => Date;
  readonly onAuditEntry?: (entry: AuditEntry) => void;
}

/** In-memory, local-only audit log. The host decides whether and where to persist the exported text. */
export function createAuditLog(options: AuditOptions = {}) {
  let enabled = options.enabled === true;
  let redact = options.redactPrompts === true;
  const limit = options.limit ?? 500;
  const entries: AuditEntry[] = [];
  const now = options.now ?? (() => new Date());
  return {
    isEnabled: () => enabled,
    setEnabled(on: boolean) {
      enabled = on;
    },
    setRedactPrompts(on: boolean) {
      redact = on;
    },
    record(
      stage: AuditStage,
      info: {
        readonly origin?: 'ai' | 'developer';
        readonly op?: string;
        readonly prompt?: string;
        readonly detail?: string;
      } = {},
    ): AuditEntry | undefined {
      if (!enabled) return undefined;
      const entry: AuditEntry = {
        at: now().toISOString(),
        stage,
        origin: info.origin ?? 'ai',
        ...(info.op !== undefined && { op: info.op }),
        ...(info.prompt !== undefined &&
          (redact
            ? {
                promptHash: `sha256:${sha256Hex(info.prompt).slice(0, 12)}`,
                promptLength: info.prompt.length,
              }
            : { prompt: info.prompt })),
        ...(info.detail !== undefined && { detail: info.detail }),
      };
      entries.push(entry);
      if (entries.length > limit) entries.shift();
      options.onAuditEntry?.(entry);
      return entry;
    },
    list: (): readonly AuditEntry[] => [...entries],
    export(): string {
      return JSON.stringify(
        { schema: 'warui-ai-audit', version: 1, entries },
        null,
        2,
      );
    },
    validateExport: (text: string) =>
      validateJson(auditJsonSchema, JSON.parse(text) as unknown),
    clear() {
      entries.length = 0;
    },
  };
}
export type AuditLog = ReturnType<typeof createAuditLog>;
