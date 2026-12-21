import type { DateTimePickerHost } from './date-time-picker-host.js';
import { pickerParts } from './plugins.js';
import { handleSelectedDay } from './date-time-picker-day-selection.js';
import { handleWarnOnce } from './date-time-picker-validation.js';

/** Returns the theme token names declared by the theme plugin. */
export const getPickerThemeTokens = (): readonly string[] => pickerParts.theme?.tokens ?? [];

/** Executes syncMobile for WarDateTimePicker. */
export function syncMobile(host: DateTimePickerHost): void {
  const mobile = host.resolvedVariant === 'mobile';
  host.setAttribute('data-variant', host.resolvedVariant);
  const overrides = host.mobileOverrides;
  const self = host as unknown as Record<string, unknown>;
  if (overrides && mobile && !host.desktopValues) {
    host.desktopValues = {};
    for (const [key, value] of Object.entries(overrides)) {
      host.desktopValues[key] = self[key];
      self[key] = value;
    }
  } else if (!mobile && host.desktopValues) {
    Object.assign(host, host.desktopValues);
    host.desktopValues = undefined;
  }
  host.back.sync(
    !!host.backButtonCloses && host.open && host.display === 'popup',
  );
}

/** Executes syncTheme for WarDateTimePicker. */
export function syncTheme(host: DateTimePickerHost): void {
  const root = host.renderRoot as ShadowRoot;
  if (host.unstyled) {
    if (!host.sheets && root.adoptedStyleSheets?.length) {
      host.sheets = [...root.adoptedStyleSheets];
      root.adoptedStyleSheets = [];
    }
  } else if (host.sheets) {
    root.adoptedStyleSheets = host.sheets;
    host.sheets = undefined;
  }
  if (host.accent) {
    host.style.setProperty('--war-dtp-accent', host.accent);
    if (pickerParts.theme)
      host.style.setProperty(
        '--war-dtp-on-accent',
        pickerParts.theme.onAccent(host.accent),
      );
  }
  host.toggleAttribute('data-open', host.open);
  host.toggleAttribute('data-empty', !handleSelectedDay(host));
  pickerParts.theme?.decorate(root, host.classNames, host.slotStyles);
}

/** Executes exportTheme for WarDateTimePicker. */
export function formatExportTheme(host: DateTimePickerHost): string {
  const computed = host.getThemeTokens();
  const tokens = Object.fromEntries(
    getPickerThemeTokens()
      .map((name): [string, string] => [
        name,
        host.style.getPropertyValue(name).trim() || (computed[name] ?? ''),
      ])
      .filter(([, v]) => v !== ''),
  );
  return JSON.stringify({ version: 1, tokens }, null, 2);
}

/** Executes getActiveVariant for WarDateTimePicker. */
export function getActiveVariant(host: DateTimePickerHost): 'desktop' | 'mobile' {
  return host.resolvedVariant;
}

/** Computes resolvedVariant for WarDateTimePicker. */
export function getResolvedVariant(host: DateTimePickerHost): 'desktop' | 'mobile' {
  if (host.variant === 'auto') return host.mobile ? 'mobile' : 'desktop';
  return host.variant;
}

/** Executes importTheme for WarDateTimePicker. */
export function handleImportTheme(host: DateTimePickerHost, json: string): string[] {
  const applied: string[] = [];
  try {
    const data = JSON.parse(json) as { tokens?: Record<string, string> };
    for (const [name, value] of Object.entries(data.tokens ?? {})) {
      if (!getPickerThemeTokens().includes(name) || typeof value !== 'string')
        continue;
      host.style.setProperty(name, value);
      applied.push(name);
    }
  } catch {
    handleWarnOnce(host, 'import-theme', 'WarDateTimePicker: importTheme needs JSON from exportTheme().');
  }
  return applied;
}

/** Executes getHeadless for WarDateTimePicker. */
export function getHeadless(host: DateTimePickerHost): { open: boolean; value: unknown; input: Record<string, string>; trigger: Record<string, string>; popup: Record<string, string>; } {
  const panel = `${host.id || 'war-dtp'}-panel`;
  return {
    open: host.open,
    value: host.getValue(),
    input: {
      role: 'combobox',
      'aria-expanded': String(host.open),
      'aria-controls': panel,
    },
    trigger: {
      type: 'button',
      'aria-haspopup': 'dialog',
      'aria-expanded': String(host.open),
    },
    popup: {
      id: panel,
      role: host.popupType === 'listbox' ? 'listbox' : 'dialog',
    },
  };
}

/** Executes getThemeTokens for WarDateTimePicker. */
export function getThemeTokens(host: DateTimePickerHost): Record<string, string> {
  const style = getComputedStyle(host);
  return Object.fromEntries(
    getPickerThemeTokens().map((name) => [name, style.getPropertyValue(name).trim()]),
  );
}
