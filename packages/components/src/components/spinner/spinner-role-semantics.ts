import { WarUIConfig } from '../../base/war-ui-config.js';
import { formatValueText } from './spinner-a11y.js';
import { spinnerProviderValues } from './spinner-config.js';
import type { SpinnerHost } from './spinner-host.js';
import { hasOverride } from './spinner-i18n.js';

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
export function writeSemantics(host: SpinnerHost): void {
  const kind = host.resolvedKind;
  host.bridgedLabelText = host.resolveLabelledBy();
  const explicitName =
    host.bridgedLabelText || host.userAriaLabel?.trim() || undefined;
  writeBaseRole(host, explicitName);
  writeStageRole(host, explicitName);
  host.applyRoleMode();
  host.setAttribute(
    'aria-busy',
    String(host.presented && host.resolvedOutcome === undefined),
  );
  host.setAttribute('data-kind', kind);
  host.toggleAttribute('data-keep-motion', !host.respectReducedMotion);
  host.toggleAttribute('data-reduced-motion', host.reducedMotion);
  writeHiddenRoles(host);
  host.syncRoleDescription();
}

/** Writes the progressbar or status role with its value attributes and name. */
function writeBaseRole(host: SpinnerHost, explicitName: string | undefined): void {
  if (host.isProgress) {
    const segmented = host.segmentCount > 0;
    host.setAttribute('role', 'progressbar');
    host.setAttribute('aria-label', explicitName ?? host.progressName);
    host.autoAriaLabelSet = !host.userAriaLabel?.trim();
    host.setAttribute('aria-valuemin', String(segmented ? 0 : host.range.min));
    host.setAttribute(
      'aria-valuemax',
      String(segmented ? host.segmentCount : host.range.max),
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
function writeStageRole(host: SpinnerHost, explicitName: string | undefined): void {
  const stage = host.stageInfo;
  if (stage) {
    const text = host.isProgress
      ? `${stage.text}: ${host.ariaValueText}`
      : stage.text;
    host.setAttribute('role', 'progressbar');
    host.setAttribute('aria-label', explicitName ?? host.progressName);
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
function writeHiddenRoles(host: SpinnerHost): void {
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
  if (host.layerMode === 'wrap' || (host.buttonMode && host.resolveButton())) {
    for (const name of [
      'role',
      'aria-label',
      'aria-valuemin',
      'aria-valuemax',
      'aria-valuenow',
      'aria-valuetext',
      ...(host.buttonMode && host.resolveButton() ? ['aria-busy'] : []),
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
    host.setAttribute('aria-label', explicitName ?? host.progressName);
    host.autoAriaLabelSet = true;
    host.setAttribute('aria-valuemin', String(host.range.min));
    host.setAttribute('aria-valuemax', String(host.range.max));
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
  const segmented = host.segmentCount > 0;
  const { min, max } = segmented
    ? { min: 0, max: host.segmentCount }
    : host.range;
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
