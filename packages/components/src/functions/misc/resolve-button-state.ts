import type { WarButtonStateFlags, WarButtonStateSnapshot } from '../../components/button/button-state.js';

/** Precedence: disabled, soft-disabled, loading, cooldown, feedback, read-only, selected. */
export function resolveButtonState(
  flags: WarButtonStateFlags,
): WarButtonStateSnapshot['state'] {
  if (flags.disabled) return 'disabled';
  if (flags.softDisabled) return 'soft-disabled';
  if (flags.loading) return 'loading';
  if (flags.cooldown) return 'cooldown';
  if (flags.feedback) return flags.feedback;
  if (flags.readOnly) return 'readonly';
  return flags.selected ? 'selected' : 'idle';
}
