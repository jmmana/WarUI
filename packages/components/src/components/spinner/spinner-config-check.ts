import { INDETERMINATE_ONLY_TYPES } from './spinner-reliability-clock.js';
import type { WarSpinnerDiagnostic, WarSpinnerDiagnosticInput } from './spinner-reliability-diagnostics.js';

/**
 * Pure dev-mode configuration validator for `WarSpinner`.
 * Detects common integration mistakes without side effects.
 */
export function getSpinnerConfigFindings(
  input: WarSpinnerDiagnosticInput,
): WarSpinnerDiagnostic[] {
  const findings: WarSpinnerDiagnostic[] = [];
  getSpinnerValueFindings(input, findings);
  if (input.decorative && input.cancelable) {
    findings.push({
      code: 'decorative-cancel',
      message:
        'a decorative spinner hides its cancel button from assistive technology; remove `decorative` or `cancelable`.',
    });
  }
  if (input.decorative && input.announce) {
    findings.push({
      code: 'decorative-announce',
      message: '`announce` has no effect on a decorative spinner.',
    });
  }
  if (input.announce && input.size === 'xs') {
    findings.push({
      code: 'xs-announce',
      message: '`announce` has no effect on `size="xs"`.',
    });
  }
  if (!input.decorative && input.roleMode === 'none') {
    findings.push({
      code: 'role-none',
      message:
        '`role="none"` removes the spinner from the accessibility tree; use `decorative` when the busy state is announced elsewhere.',
    });
  }
  return findings;
}

/** Collects the findings about value, interaction blocking and stall timeout. */
function getSpinnerValueFindings(input: WarSpinnerDiagnosticInput, findings: WarSpinnerDiagnostic[]): void {
  const hasExplicitValue =
    input.hasValueAttr ||
    (typeof input.value === 'number' &&
      Number.isFinite(input.value) &&
      input.value !== 0);
  if (
    hasExplicitValue &&
    (INDETERMINATE_ONLY_TYPES as readonly string[]).includes(input.type)
  ) {
    findings.push({
      code: 'value-on-indeterminate-type',
      message: `\`value\` was passed on \`type="${input.type}"\`, which does not render a determinate arc; use \`type="ring"\` with \`determinate\` for progress.`,
    });
  }
  if (
    input.mode === 'inline' &&
    input.hasBlockInteractionAttr &&
    input.blockInteraction
  ) {
    findings.push({
      code: 'block-interaction-inline',
      message:
        '`blockInteraction="true"` has no effect on `mode="inline"`; set `mode="overlay"` or `mode="fullscreen"`.',
    });
  }
  if (
    (input.hasStallTimeoutAttr || input.stallTimeoutMs !== undefined) &&
    (typeof input.stallTimeoutMs !== 'number' ||
      !Number.isFinite(input.stallTimeoutMs) ||
      input.stallTimeoutMs <= 0)
  ) {
    findings.push({
      code: 'invalid-stall-timeout',
      message: `\`stallTimeoutMs\` must be a positive finite number in milliseconds (received ${String(input.stallTimeoutMs)}).`,
    });
  }
}
