import { isPlain, type Parsed, inferType, parseValue, serializeValue, convertKind, formatWall, normalizePrecision } from './codec.js';
import { instantToWall, wallToInstant } from './zone.js';
import type { RangeViolation } from './model-types.js';
import { getConfigValue, emitWarning, resolveDateAdapter, resolveModelZone, getCodecOptions } from './date-time-config.js';
import type { DateTimeModelHost } from './date-time-model-host.js';

export function parseModelValue(host: DateTimeModelHost, rawValue: unknown): Parsed {
    const raw =
      typeof rawValue === 'object' &&
      rawValue !== null &&
      !(rawValue instanceof Date) &&
      'start' in rawValue &&
      'end' in rawValue &&
      // A week or quarter object goes whole to `parseValue`: its text counts.
      !('week' in rawValue) &&
      !('quarter' in rawValue)
        ? (rawValue as { start: unknown }).start
        : rawValue;
    let input = raw;
    let type = host.valueType;
    if (host.cfg.parseValue) {
      try {
        input = host.cfg.parseValue(raw);
      } catch {
        return { kind: 'invalid', reason: 'unparseable' };
      }
      type =
        input instanceof Date || input === null
          ? 'date'
          : resolveDateAdapter(host)
            ? 'adapter'
            : type;
    } else if (raw === '' && typeof raw === 'string')
      emitWarning(host, 'empty-string',
        'An empty string value is treated as empty. Fix: pass null.',
      );
    if (
      !host.cfg.parseValue &&
      getConfigValue(host, 'valueType') === 'auto' &&
      host.resolved === undefined
    ) {
      const inferred = inferType(raw);
      if (inferred) {
        const attempt = parseValue(raw, inferred, getCodecOptions(host));
        if (attempt.kind === 'ok') {
          host.resolved = inferred;
          host.callbacks.onValueTypeResolved?.(inferred);
        }
        return attempt;
      }
    }
    return parseValue(input, type, getCodecOptions(host));
  }

/** The app's `serializeValue`; a hook that throws leaves the value as it was and says so. */
function applySerializeHook(host: DateTimeModelHost, value: unknown): unknown {
  if (!host.cfg.serializeValue) return value;
  try {
    return host.cfg.serializeValue(value);
  } catch (error) {
    emitWarning(host, 'serialize-hook', `serializeValue threw: ${String(error)}`);
    return value;
  }
}

export function serializeModelValue(host: DateTimeModelHost, ms: number | null): unknown {
    if (ms === null) return getConfigValue(host, 'emptyValue');
    const range = host.cfg.periodRange?.(ms);
    if (range) {
      const one = (value: number): unknown =>
        serializeValue(
          convertKind(value, host.plain, isPlain(host.emitType)),
          host.emitType,
          getCodecOptions(host),
        );
      return { start: one(range.start), end: one(range.end) };
    }
    const converted = convertKind(ms, host.plain, isPlain(host.emitType));
    const value = serializeValue(converted, host.emitType, getCodecOptions(host));
    return applySerializeHook(host, value);
  }

export function getDayStart(host: DateTimeModelHost, ms: number | null): { date?: string | null } {
    if (!host.cfg.dateOnly) return {};
    if (ms === null) return { date: null };
    const wall = host.plain ? ms : instantToWall(ms, resolveModelZone(host));
    return { date: formatWall(wall, 'date') };
  }

export function boundToLimits(host: DateTimeModelHost, raw: unknown): number | undefined {
    if (raw === undefined || raw === null || raw === '') return undefined;
    const type =
      getConfigValue(host, 'valueType') === 'auto' ? inferType(raw) : host.valueType;
    if (!type) return undefined;
    const parsed = parseValue(raw, type, getCodecOptions(host));
    if (parsed.kind !== 'ok') return undefined;
    return convertKind(parsed.ms, isPlain(type), host.plain);
  }

export function getWallOffset(host: DateTimeModelHost, ms: number): number {
    return host.plain ? 0 : instantToWall(ms, resolveModelZone(host)) - ms;
  }

export function applyPrecision(host: DateTimeModelHost, ms: number): number {
    const offset = getWallOffset(host, ms);
    const wall = normalizePrecision(ms + offset, {
      precision: getConfigValue(host, 'precision'),
      minuteStep: getConfigValue(host, 'minuteStep'),
      mode: getConfigValue(host, 'precisionMode'),
    });
    return host.plain
      ? wall
      : wallToInstant(wall, resolveModelZone(host), getConfigValue(host, 'overlap'));
  }

export function normalizeModelMs(host: DateTimeModelHost, ms: number): {
    ms: number;
    violation?: RangeViolation;
    rejected: boolean;
  } {
    let next = applyPrecision(host, ms);
    if (host.boundsBroken) return { ms: next, rejected: false };
    const min = boundToLimits(host, host.cfg.min);
    const max = boundToLimits(host, host.cfg.max);
    const policy = getConfigValue(host, 'outOfRange');
    const bound =
      min !== undefined && next < min
        ? 'min'
        : max !== undefined && next > max
          ? 'max'
          : undefined;
    if (!bound) return { ms: next, rejected: false };
    const limit = bound === 'min' ? (min as number) : (max as number);
    const violation: RangeViolation = {
      attempted: serializeModelValue(host, next),
      bound,
      limit: serializeModelValue(host, limit),
      policy,
    };
    if (policy === 'reject') return { ms: next, violation, rejected: true };
    next = limit;
    return { ms: next, violation, rejected: false };
  }

export function isEqualMs(host: DateTimeModelHost, a: number | null, b: number | null): boolean {
    if (host.cfg.isEqual)
      return host.cfg.isEqual(serializeModelValue(host, a), serializeModelValue(host, b));
    if (a === null || b === null) return a === b;
    const step = {
      precision: getConfigValue(host, 'equalityGranularity'),
      minuteStep: 1,
      mode: 'truncate' as const,
    };
    return normalizePrecision(a, step) === normalizePrecision(b, step);
  }

export function truncateWall(host: DateTimeModelHost, wall: number): number {
    return normalizePrecision(wall, {
      precision: getConfigValue(host, 'precision'),
      minuteStep: getConfigValue(host, 'minuteStep'),
      mode: getConfigValue(host, 'precisionMode'),
    });
  }
