import type { WarDatePicker } from './war-date-picker.js';

const COMBOBOX = ['role', 'aria-haspopup', 'aria-expanded'];

/** The input is a combobox in the time modes; the date mode keeps its own semantics. */
function handleCombobox(host: WarDatePicker): void {
  const input = host.renderRoot.querySelector('input');
  if (!input) return;
  if (host.mode === 'date') {
    for (const name of COMBOBOX) input.removeAttribute(name);
    return;
  }
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-haspopup', 'dialog');
  input.setAttribute('aria-expanded', String(host.open));
}

function handleOption(option: HTMLButtonElement, reason: string): void {
  if (option.disabled) option.setAttribute('aria-disabled', 'true');
  else option.removeAttribute('aria-disabled');
  if (option.disabled && reason)
    option.setAttribute('aria-description', reason);
  else option.removeAttribute('aria-description');
}

/** Says which choices are disabled and why, and what window of the day applies. */
export function handleDecorate(host: WarDatePicker): void {
  handleCombobox(host);
  const bounds = host.renderRoot.querySelector('#time-bounds');
  for (const column of host.renderRoot.querySelectorAll(
    '[role=listbox].column',
  )) {
    if (bounds) column.setAttribute('aria-describedby', 'time-bounds');
    else column.removeAttribute('aria-describedby');
    for (const option of column.querySelectorAll<HTMLButtonElement>(
      '[role=option]',
    ))
      handleOption(option, host.disabledReason);
  }
}
