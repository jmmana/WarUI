import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getKeyBindingIssues } from './keymap-validate.js';

/** In development mode: says each problem of a new `keyBindings` once. */
export function handleKeyBindingWarnings(host: DateTimePickerHost): void {
  if (!isDevMode() || !host.devWarnings || !host.keyBindings) return;
  for (const issue of getKeyBindingIssues(host.keyBindings, host.platform)) {
    if (host.onKeyBindingWarning) host.onKeyBindingWarning(issue);
    else devWarn('war-date-time-picker', issue.message, true);
  }
}
