import { SplitButtonBaseLifecycle } from './split-button-base-lifecycle.js';
import { type WarDropdownItem } from '../dropdown/war-dropdown.js';
import type { WarSplitButtonTrackDetail } from './split-button-types.js';
import { getSplitButtonHost } from './split-button-host.js';
import { track, failed, completed, declarative, selectedItem, primaryText, runPrimary, run } from './split-button-actions.js';
import { primaryButton, triggerButton, focusPrimary, focusTrigger, focus } from './split-button-focus.js';

/** Métodos y getters públicos de selección, foco y ejecución primaria de `WarSplitButton`. */
export class SplitButtonBaseApi extends SplitButtonBaseLifecycle {
  private track(type: WarSplitButtonTrackDetail['type'], id: string): void { track(getSplitButtonHost(this), type, id); }

  private failed(id: string, error: unknown): void { failed(getSplitButtonHost(this), id, error); }

  private completed(id: string): void { completed(getSplitButtonHost(this), id); }

  private declarative(): WarDropdownItem[] { return declarative(getSplitButtonHost(this)); }

  /** The entry the primary button runs, when one was promoted. */
  get selectedItem(): WarDropdownItem | undefined { return selectedItem(getSplitButtonHost(this)); }

  /** Text shown on the button. */
  protected get primaryText(): string { return primaryText(getSplitButtonHost(this)); }

  /** Runs the primary action as a click on the primary button would. */
  async runPrimary(): Promise<void> { return runPrimary(getSplitButtonHost(this)); }

  private async run(id: string, action?: () => unknown): Promise<void> { return run(getSplitButtonHost(this), id, action); }

  private get primaryButton(): HTMLButtonElement | null { return primaryButton(getSplitButtonHost(this)); }

  private get triggerButton(): HTMLButtonElement | null { return triggerButton(getSplitButtonHost(this)); }

  focusPrimary(): void { focusPrimary(getSplitButtonHost(this)); }

  focusTrigger(): void { focusTrigger(getSplitButtonHost(this)); }

  override focus(options?: FocusOptions): void { focus(getSplitButtonHost(this), options); }
}
