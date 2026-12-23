// Development diagnostics of WarSpinner. Downloads in development or with `diagnosticsEnabled`.
import { devWarn, isDevMode } from '../../../base/dev-warn.js';
import { contrastRatio } from '../spinner-a11y.js';
import { getSpinnerConfigFindings } from '../spinner-config-check.js';
import type { SpinnerHost } from '../spinner-host.js';
import type { WarSpinnerDiagnosticsEventDetail } from '../spinner-reliability.js';
import { resolvedMode } from '../spinner-visibility-requests.js';
import type { WarSpinner } from '../war-spinner.js';

/** Reports configuration mistakes once each. */
export function emitDiagnostics(host: SpinnerHost): void {
  const devOn = (host.constructor as unknown as typeof WarSpinner).development || isDevMode();
  const diagOn = (host.constructor as unknown as typeof WarSpinner).diagnosticsEnabled;
  const record = (code: string, message: string): void => {
    if (host.warned.has(code)) return;
    host.warned.add(code);
    host.diagnosticMessages.push(message);
    if (devOn) devWarn('war-spinner', message, true);
    if (diagOn) {
      host.emit<WarSpinnerDiagnosticsEventDetail>('spinner-diagnostics', {
        code,
        message,
        warnings: [...host.diagnosticMessages],
      });
    }
  };
  const findings = getSpinnerConfigFindings({
    type: host.type,
    mode: resolvedMode(host),
    size: host.size,
    value: host.value,
    hasValueAttr: host.hasAttribute('value'),
    determinate: host.determinate,
    blockInteraction: host.blockInteraction,
    hasBlockInteractionAttr: host.hasAttribute('block-interaction'),
    stallTimeoutMs: host.stallTimeoutMs,
    hasStallTimeoutAttr: host.hasAttribute('stall-timeout-ms'),
    decorative: host.decorative,
    cancelable: host.cancelable,
    announce: host.announce,
    roleMode: host.roleMode,
  });
  for (const finding of findings) {
    record(finding.code, finding.message);
  }
  const hasExplicitLabel =
    (host.hasAttribute('label') && host.label.trim() !== '') ||
    (!host.hasAttribute('label') && host.label.trim() !== '' && host.label !== 'Loading') ||
    Boolean(host.userAriaLabel?.trim()) ||
    Boolean(host.ariaLabelledby?.trim()) ||
    host.resolvedOutcome !== undefined ||
    host.stageInfo !== undefined;
  if (!host.decorative && host.roleMode !== 'none' && !host.wrapped && !hasExplicitLabel)
    record('missing-label', 'standalone spinner has no explicit label; set `label`, `aria-label`, `aria-labelledby`, or `decorative`.');
  handleLowContrast(host, record);
}

/** Reports label and indicator colours below the WCAG AA minimum. */
function handleLowContrast(host: SpinnerHost, once: (key: string, message: string) => void): void {
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  const hostStyle = view.getComputedStyle(host);
  const labelColor =
    hostStyle.getPropertyValue('--war-spinner-label-color').trim() ||
    (host.renderRoot.querySelector('.label')
      ? view.getComputedStyle(host.renderRoot.querySelector('.label') as Element).color
      : '');
  const surfaceBg =
    hostStyle.getPropertyValue('--war-spinner-backdrop-color').trim() ||
    host.backdropColor?.trim() ||
    (host.parentElement
      ? view.getComputedStyle(host.parentElement).backgroundColor
      : '');
  const labelRatio = contrastRatio(labelColor, surfaceBg);
  if (labelRatio !== undefined && labelRatio < 4.5) {
    once(
      'low-contrast-label',
      `custom label contrast (${labelRatio.toFixed(2)}:1) is below the 4.5:1 WCAG AA minimum.`,
    );
  }
  const indicatorColor = hostStyle.getPropertyValue('--war-spinner-color').trim();
  const indicatorRatio = contrastRatio(indicatorColor, surfaceBg);
  if (indicatorRatio !== undefined && indicatorRatio < 3) {
    once(
      'low-contrast-indicator',
      `custom indicator contrast (${indicatorRatio.toFixed(2)}:1) is below the 3:1 WCAG AA minimum.`,
    );
  }
}
