import type { DateTimePickerHost } from './date-time-picker-host.js';

/** Executes writeUrl for WarDateTimePicker. */
export function handleWriteUrl(host: DateTimePickerHost): void {
  const name = host.presetUrlParam;
  if (!name) return;
  const url = new URL(location.href);
  if (host.relativeValue) url.searchParams.set(name, host.relativeValue);
  else url.searchParams.delete(name);
  history.replaceState(history.state, '', url);
}

/** Executes readUrl for WarDateTimePicker. */
export function handleReadUrl(host: DateTimePickerHost): void {
  const name = host.presetUrlParam;
  if (host.isUrlRead || !name || !host.model) return;
  host.isUrlRead = true;
  const found = new URL(location.href).searchParams.get(name);
  if (found && host.getPresetRange(found)) {
    host.presetValueMode = 'relative';
    host.relativeValue = found;
  }
}
