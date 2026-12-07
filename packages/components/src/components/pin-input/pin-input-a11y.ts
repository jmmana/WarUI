/** Accessibility data for WarPinInput: keyboard map and plain-text descriptions. Never includes the code. */

export interface PinInputKey {
  keys: string;
  action: string;
}

/** Every key the component handles. Tab and browser shortcuts are left alone. */
export const PIN_INPUT_KEYMAP: readonly PinInputKey[] = [
  { keys: '0-9, A-Z', action: 'Type a character and move forward' },
  {
    keys: 'ArrowLeft / ArrowRight',
    action: 'Move between boxes (follows direction)',
  },
  { keys: 'Home / End', action: 'First box / last reachable box' },
  { keys: 'Backspace', action: 'Delete and move back' },
  { keys: 'Delete', action: 'Delete in place' },
  { keys: 'Ctrl/Cmd+A', action: 'Select the whole code' },
  { keys: 'Ctrl/Cmd+Backspace', action: 'Clear the code' },
  { keys: 'Ctrl/Cmd+V', action: 'Paste the code' },
  { keys: 'Ctrl/Cmd+Z', action: 'Undo (when undoable)' },
  { keys: 'Escape', action: 'Dismiss the tooltip' },
];

/** "3 of 6 characters entered, not complete." */
export function describePinInput(facts: {
  length: number;
  filled: number;
  masked?: boolean;
  state?: string;
}): string {
  const parts = [`${facts.filled} of ${facts.length} characters entered`];
  if (facts.masked) parts.push('hidden');
  if (facts.state && facts.state !== 'idle') parts.push(facts.state);
  return `${parts.join(', ')}.`;
}

/** Concise summary of the changes between two filled counts and states. */
export function summarizePinInputChanges(
  log: readonly { filled: number; state: string }[],
): string {
  const first = log[0];
  const last = log[log.length - 1];
  if (!first || !last || log.length < 2) return 'No changes.';
  const states = [...new Set(log.map((entry) => entry.state))];
  return `${log.length - 1} changes: ${first.filled} to ${last.filled} characters${
    states.length > 1 ? `, states ${states.join(' then ')}` : ''
  }.`;
}
