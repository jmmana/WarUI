import { groups } from './gauge-groups.js';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseState } from './gauge-base-state.js';

/** Sync groups and form participation of the gauge. */
export abstract class GaugeBaseForm extends GaugeBaseState {
  private joinGroup(): void {
    const host = getGaugeHost(this);
    if (host.group === host.syncGroup) return;
    this.leaveGroup();
    host.group = host.syncGroup;
    if (!host.group) return;
    const members = groups.get(host.group) ?? new Set();
    members.add(host);
    groups.set(host.group, members);
    for (const member of members) member.requestUpdate();
  }


  private leaveGroup(): void {
    const host = getGaugeHost(this);
    const members = groups.get(host.group);
    members?.delete(host);
    for (const member of members ?? []) member.requestUpdate();
    if (members && !members.size) groups.delete(host.group);
    host.group = '';
  }


  /* ---------- form ---------- */

  get form(): HTMLFormElement | null {
    const host = getGaugeHost(this);
    return host.internals?.form ?? null;
  }

  get validity(): ValidityState | undefined {
    const host = getGaugeHost(this);
    return host.internals?.validity;
  }

  get validationMessage(): string {
    const host = getGaugeHost(this);
    return host.internals?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    const host = getGaugeHost(this);
    return (
      host.internals?.checkValidity?.() ??
      !(host.required && host.value === null)
    );
  }

  reportValidity(): boolean {
    const host = getGaugeHost(this);
    return host.internals?.reportValidity?.() ?? this.checkValidity();
  }

  formResetCallback(): void {
    const host = getGaugeHost(this);
    host.value = host.defaultValue;
  }

  formDisabledCallback(disabled: boolean): void {
    const host = getGaugeHost(this);
    host.disabled = disabled;
  }


  private syncForm(): void {
    const host = getGaugeHost(this);
    host.internals?.setFormValue?.(
      host.value === null ? null : String(host.value),
    );
    const missing = host.required && host.value === null;
    host.internals?.setValidity?.(
      missing ? { valueMissing: true } : {},
      missing ? host.text.emptyText : '',
      missing
        ? (this.renderRoot.querySelector<HTMLElement>('[part~="base"]') ??
            undefined)
        : undefined,
    );
  }
}
