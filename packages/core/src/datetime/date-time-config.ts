import { type CodecOptions } from './codec.js';
import { isValidZone, resolveZone } from './zone.js';
import { type WarDateAdapter, resolveAdapter, getDefaultAdapter } from './adapter.js';
import type { DateTimeConfig } from './model-types.js';
import { type Defaults, DEFAULTS, isProduction } from './model-defaults.js';
import { boundToLimits } from './date-time-value-codec.js';
import type { DateTimeModelHost } from './date-time-model-host.js';

export function getConfigValue<K extends keyof Defaults>(host: DateTimeModelHost, key: K): NonNullable<DateTimeConfig[K]> {
    return (host.cfg[key] ?? DEFAULTS[key]) as NonNullable<DateTimeConfig[K]>;
  }

export function emitWarning(host: DateTimeModelHost, key: string, message: string, level: 'warn' | 'error' = 'warn'): void {
    if (!getConfigValue(host, 'devWarnings') || isProduction() || host.warned.has(key))
      return;
    host.warned.add(key);
    const id = host.cfg.id ? `[${host.cfg.id}] ` : '';
    host.callbacks.onWarn?.(`${id}${message}`, level);
  }

export function checkConfigIssues(host: DateTimeModelHost): void {
    const min = boundToLimits(host, host.cfg.min);
    const max = boundToLimits(host, host.cfg.max);
    host.boundsBroken = min !== undefined && max !== undefined && min > max;
    if (host.boundsBroken)
      emitWarning(host, 'min-max',
        'min is greater than max: the range constraints are ignored. Fix: swap or remove one bound.',
        'error',
      );
    if (host.cfg.emitAs === 'adapter' && !resolveDateAdapter(host))
      emitWarning(host, 'emit-adapter',
        'emitAs="adapter" needs an adapter. Fix: pass `adapter` or call setDefaultAdapter().',
        'error',
      );
    if (host.cfg.timeZone && !isValidZone(resolveZone(host.cfg.timeZone)))
      emitWarning(host, 'zone', `Unknown time zone "${host.cfg.timeZone}".`, 'error');
  }

export function resolveDateAdapter(host: DateTimeModelHost): WarDateAdapter | undefined {
    const configured = host.cfg.adapter;
    return configured !== undefined
      ? resolveAdapter(configured)
      : getDefaultAdapter();
  }

export function resolveModelZone(host: DateTimeModelHost): string {
    const zone = resolveZone(host.cfg.timeZone);
    return isValidZone(zone) ? zone : resolveZone('local');
  }

export function getCodecOptions(host: DateTimeModelHost): CodecOptions {
    return {
      zone: resolveModelZone(host),
      overlap: getConfigValue(host, 'overlap'),
      epochUnit: getConfigValue(host, 'epochUnit'),
      isoFormat: getConfigValue(host, 'isoFormat'),
      isoPrecision: getConfigValue(host, 'isoPrecision'),
      adapter: resolveDateAdapter(host),
    };
  }
