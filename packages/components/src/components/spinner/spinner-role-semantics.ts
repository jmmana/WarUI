import { WarUIConfig } from '../../base/war-ui-config.js';
import { formatValueText } from './spinner-a11y.js';
import { spinnerProviderValues } from './spinner-config.js';
import type { SpinnerHost } from './spinner-host.js';
import { hasOverride } from './spinner-i18n.js';
import { resolveButton } from './spinner-button-anchor.js';
import { getProgressName, reducedMotion } from './spinner-messages-render-state.js';
import { segmentCount, range } from './spinner-progress-state.js';
import { resolveLabelledBy } from './spinner-updated-layout.js';
import { getLayerMode } from './spinner-visibility-requests.js';

/** Executes syncRoleDescription for WarSpinner. */
export function syncRoleDescription(host: SpinnerHost): void {
  const role = host.getAttribute('role');
  const key =
    role === 'progressbar'
      ? 'progressRoleDescription'
      : role === 'status'
        ? 'statusRoleDescription'
        : undefined;
  const provider = host.isConnected ? spinnerProviderValues(host) : undefined;
  const text =
    key !== undefined &&
    (host.localizeRole ||
      hasOverride(key, WarUIConfig.get().i18n, provider?.i18n, host.i18n))
      ? host.strings[key].trim()
      : '';
  if (text !== '') {
    host.setAttribute('aria-roledescription', text);
    host.roleDescriptionSet = true;
  } else if (host.roleDescriptionSet) {
    host.removeAttribute('aria-roledescription');
    host.roleDescriptionSet = false;
  }
}

/** Executes writeSemantics for WarSpinner. */
export function setSemantics(host: SpinnerHost): void {
  const kind = host.resolvedKind;
  host.bridgedLabelText = resolveLabelledBy(host);
  const explicitName =
    host.bridgedLabelText || host.userAriaLabel?.trim() || undefined;
  setBaseRole(host, explicitName);
  setStageRole(host, explicitName);
  applyRoleMode(host);
  host.setAttribute(
    'aria-busy',
    String(host.presented && host.resolvedOutcome === undefined),
  );
  host.setAttribute('data-kind', kind);
  host.toggleAttribute('data-keep-motion', !host.respectReducedMotion);
  host.toggleAttribute('data-reduced-motion', reducedMotion(host));
  setHiddenRoles(host);
  syncRoleDescription(host);
}

/** Writes the progressbar or status role with its value attributes and name. */
function setBaseRole(host: SpinnerHost, explicitName: string | undefined): void {
  if (host.isProgress) {
    const segmented = segmentCount(host) > 0;
    host.setAttribute('role', 'progressbar');
    host.setAttribute('aria-label', explicitName ?? getProgressName(host));
    host.autoAriaLabelSet = !host.userAriaLabel?.trim();
    host.setAttribute('aria-valuemin', String(segmented ? 0 : range(host).min));
    host.setAttribute(
      'aria-valuemax',
      String(segmented ? segmentCount(host) : range(host).max),
    );
    host.setAttribute('aria-valuenow', String(host.resolvedValue));
    host.setAttribute('aria-valuetext', host.ariaValueText);
  } else {
    host.setAttribute('role', 'status');
    for (const name of [
      'aria-valuemin',
      'aria-valuemax',
      'aria-valuenow',
      'aria-valuetext',
    ])
      host.removeAttribute(name);
    if (host.bridgedLabelText) {
      host.setAttribute('aria-label', host.bridgedLabelText);
      host.autoAriaLabelSet = true;
    } else if (host.userAriaLabel?.trim()) {
      host.setAttribute('aria-label', host.userAriaLabel.trim());
      host.autoAriaLabelSet = false;
    } else if (host.autoAriaLabelSet) {
      host.removeAttribute('aria-label');
      host.autoAriaLabelSet = false;
    }
  }
}

/** Writes the stage role, name and value text when the spinner has stages. */
function setStageRole(host: SpinnerHost, explicitName: string | undefined): void {
  const stage = host.stageInfo;
  if (stage) {
    const text = host.isProgress
      ? `${stage.text}: ${host.ariaValueText}`
      : stage.text;
    host.setAttribute('role', 'progressbar');
    host.setAttribute('aria-label', explicitName ?? getProgressName(host));
    host.autoAriaLabelSet = !host.userAriaLabel?.trim();
    if (!host.isProgress) {
      host.setAttribute('aria-valuemin', '1');
      host.setAttribute('aria-valuemax', String(stage.total));
      host.setAttribute('aria-valuenow', String(stage.index + 1));
    }
    host.setAttribute('aria-valuetext', text);
  }
}

/** Removes the role attributes when the spinner is decorative or wraps another element. */
function setHiddenRoles(host: SpinnerHost): void {
  if (host.decorative) {
    for (const name of [
      'role',
      'aria-label',
      'aria-busy',
      'aria-valuemin',
      'aria-valuemax',
      'aria-valuenow',
      'aria-valuetext',
    ])
      host.removeAttribute(name);
    host.autoAriaLabelSet = false;
    host.setAttribute('aria-hidden', 'true');
  } else if (host.getAttribute('aria-hidden') === 'true') {
    host.removeAttribute('aria-hidden');
  }
  if (getLayerMode(host) === 'wrap' || (host.buttonMode && resolveButton(host))) {
    for (const name of [
      'role',
      'aria-label',
      'aria-valuemin',
      'aria-valuemax',
      'aria-valuenow',
      'aria-valuetext',
      ...(host.buttonMode && resolveButton(host) ? ['aria-busy'] : []),
    ])
      host.removeAttribute(name);
    host.autoAriaLabelSet = false;
  }
}

/** Computes completionMessage for WarSpinner. */
export function completionMessage(host: SpinnerHost): string {
  const text = (host.completionText ?? '').trim();
  return text === '' || text === 'Complete'
    ? host.strings.completedLabel
    : host.completionText;
}

/** Picks the success announcement: the app's own text wins over the language. */
export function getSuccessText(host: SpinnerHost): string {
  return host.successMessage === 'Done'
    ? (host.strings.successLabel ?? host.successMessage)
    : host.successMessage;
}

/** Picks the error announcement: the app's own text wins over the language. */
export function getFailureText(host: SpinnerHost): string {
  return host.errorMessage === 'Failed'
    ? (host.strings.errorLabel ?? host.errorMessage)
    : host.errorMessage;
}

/** Picks the retry button text: the app's own text wins over the language. */
export function getRetryText(host: SpinnerHost): string {
  const text = (host.retryLabel ?? '').trim();
  return text === '' || text === 'Retry'
    ? (host.strings.retryLabel ?? 'Retry')
    : host.retryLabel;
}

/** Computes cancelText for WarSpinner. */
export function cancelText(host: SpinnerHost): string {
  const text = (host.cancelLabel ?? '').trim();
  return text === '' || text === 'Cancel'
    ? host.strings.cancelLabel
    : host.cancelLabel;
}

/** Executes applyRoleMode for WarSpinner. */
export function applyRoleMode(host: SpinnerHost): void {
  const mode = host.roleMode;
  const strip = (names: readonly string[]): void => {
    for (const name of names) host.removeAttribute(name);
  };
  const values = [
    'aria-valuemin',
    'aria-valuemax',
    'aria-valuenow',
    'aria-valuetext',
  ];
  const explicitName =
    host.bridgedLabelText || host.userAriaLabel?.trim() || undefined;
  if (mode === 'progressbar' && !host.isProgress && !host.stageInfo) {
    host.setAttribute('role', 'progressbar');
    host.setAttribute('aria-label', explicitName ?? getProgressName(host));
    host.autoAriaLabelSet = true;
    host.setAttribute('aria-valuemin', String(range(host).min));
    host.setAttribute('aria-valuemax', String(range(host).max));
    strip(['aria-valuenow', 'aria-valuetext']);
  } else if (mode === 'status' && !host.stageInfo) {
    host.setAttribute('role', 'status');
    strip(values);
  } else if (mode === 'none') {
    host.setAttribute('role', 'none');
    strip(['aria-label', ...values]);
    host.autoAriaLabelSet = false;
    return;
  }
  const template = (host.valueTextTemplate ?? '').trim();
  if (template === '' || host.stageInfo) return;
  const segmented = segmentCount(host) > 0;
  const { min, max } = segmented
    ? { min: 0, max: segmentCount(host) }
    : range(host);
  if (host.getAttribute('role') !== 'status' || !host.isProgress)
    host.setAttribute(
      'aria-valuetext',
      formatValueText(
        template,
        host.resolvedValue,
        min,
        max,
        host.formatter,
      ),
    );
}
