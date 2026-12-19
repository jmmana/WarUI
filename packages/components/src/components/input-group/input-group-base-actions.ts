import type { WarInputGroupActionDetail } from './input-group-types.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseKeyboard } from './input-group-base-keyboard.js';

/** Actions such as run, submit, copy and stepping of the input group. */
export abstract class WarInputGroupBaseActions extends WarInputGroupBaseKeyboard {
  private requestId = 0;
  private queued: string[] = [];
  private recentValues: string[] = [];
  private retried: string = '';
  // ---- actions -------------------------------------------------------------

  /**
   * Runs a named action (`submit`, `copy`, `clear`, `generate`, `increase`,
   * `decrease`, `voice`, `scan` or a menu id).
   */
  async run(action: string, confirmed = false): Promise<void> {
    const host = getInputGroupHost(this);
    if (this.disabled || this.loading) return;
    const detail: WarInputGroupActionDetail = {
      action,
      value: this.value,
      values: this.values,
    };
    if (!confirmed) {
      if (!host.fire('before-action', detail, true)) return;
      if (this.confirmActions?.includes(action)) {
        host.pending = action;
        host.open = 'confirm';
        return;
      }
    }
    host.open = '';
    try {
      if (action === 'clear') this.clear();
      else if (action === 'copy') await this.copy();
      else if (action === 'generate') await this.generate();
      else if (action === 'increase') this.stepBy(1);
      else if (action === 'decrease') this.stepBy(-1);
      else if (action === 'voice' && this.voiceInput)
        this.receive(await this.voiceInput());
      else if (action === 'scan' && this.scanner)
        this.receive(await this.scanner());
      else if (action === 'submit') await this.submit();
      host.fire('action', detail);
    } catch (error) {
      host.outcome = 'failed';
      this.retried = action;
      const message = error instanceof Error ? error.message : String(error);
      this.announce(message);
      host.fire('error', { message });
    }
  }
  /** Runs the failed action again. */
  async retry(): Promise<void> {
    const host = getInputGroupHost(this);
    const action = this.retried;
    this.errorState = '';
    host.outcome = '';
    if (action) await this.run(action, true);
  }
  /** Validates and calls `onSubmit`, or submits the owning form. */
  async submit(): Promise<void> {
    const host = getInputGroupHost(this);
    if (!this.validate()) return;
    if (this.recent && this.value)
      this.recentValues = [
        this.value,
        ...this.recentValues.filter((v) => v !== this.value),
      ].slice(0, 3);
    if (!this.onSubmit) {
      host.internals?.form?.requestSubmit();
      return;
    }
    this.loading = true;
    host.outcome = '';
    try {
      await this.onSubmit(this.values);
      host.outcome = 'done';
      this.announce(host.text('inputGroupDone'));
    } finally {
      this.loading = false;
    }
  }
  private receive(value: string): void {
    const host = getInputGroupHost(this);
    host.write(this.parts[0]!.name, value);
    host.fire('change', host.detail(this.parts[0]!.name, 'user'));
  }
  async copy(): Promise<void> {
    const host = getInputGroupHost(this);
    const text = this.copyFormat.split('{value}').join(this.value);
    await (this.writeClipboard ?? ((t) => navigator.clipboard.writeText(t)))(
      text,
    );
    host.outcome = 'copied';
    this.announce(host.text('inputGroupCopied'));
  }
  /** Fills the first part with `generator()`. */
  async generate(): Promise<void> {
    if (this.generator && !this.readOnly) this.receive(this.generator());
    await this.updateComplete;
  }
  stepBy(direction: number): void {
    const host = getInputGroupHost(this);
    if (this.readOnly) return;
    const part = this.parts.find((p) => p.type === 'number') ?? this.parts[0]!;
    let next = Number(this.values[part.name] || 0) + direction * this.step;
    if (this.min !== undefined) next = Math.max(this.min, next);
    if (this.max !== undefined) next = Math.min(this.max, next);
    host.write(part.name, String(Math.round(next * 1e6) / 1e6));
    host.fire('change', host.detail(part.name, 'user'));
  }
}
