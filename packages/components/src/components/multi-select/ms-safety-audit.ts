export interface MultiSelectAuditFinding {
  code: string;
  severity: 'high' | 'medium' | 'low';
  message: string;
}

/** Risky settings in a configuration. */
export function multiSelectAuditConfig(c: {
  renderMode: 'text' | 'html';
  hasSanitizer: boolean;
  hasTrustedTypes: boolean;
  maxSearchLength: number;
  maxOptions: number;
  remote: boolean;
  requestTimeoutMs: number;
}): MultiSelectAuditFinding[] {
  const out: MultiSelectAuditFinding[] = [];
  if (c.renderMode === 'html' && !c.hasSanitizer)
    out.push({
      code: 'HTML_NO_SANITIZER',
      severity: 'high',
      message: 'html render mode needs a sanitizer',
    });
  if (c.renderMode === 'html' && !c.hasTrustedTypes)
    out.push({
      code: 'HTML_NO_TRUSTED_TYPES',
      severity: 'medium',
      message: 'no Trusted Types policy supplied',
    });
  if (c.maxSearchLength <= 0)
    out.push({
      code: 'NO_SEARCH_LIMIT',
      severity: 'low',
      message: 'search text has no length limit',
    });
  if (c.maxOptions <= 0)
    out.push({
      code: 'NO_OPTION_LIMIT',
      severity: 'low',
      message: 'option count has no limit',
    });
  if (c.remote && c.requestTimeoutMs <= 0)
    out.push({
      code: 'NO_TIMEOUT',
      severity: 'medium',
      message: 'remote requests never time out',
    });
  return out;
}

/** Own enumerable config keys of a plain object, safe to merge (arrays and primitives give nothing). */
export function multiSelectOwnConfig(config: unknown): Record<string, unknown> {
  if (typeof config !== 'object' || config === null || Array.isArray(config))
    return {};
  return Object.fromEntries(Object.entries(config as Record<string, unknown>));
}
