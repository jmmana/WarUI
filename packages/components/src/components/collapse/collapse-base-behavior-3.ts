import { handlePointerEnter, handlePointerLeave, handleFocus, handlePointerDown, handlePointerUp } from './collapse-interaction.js';
import { getCollapseHost } from './collapse-host.js';
import { handleHash, storageKey, loadOpen, saveOpen, syncHash } from './collapse-toggle.js';
import { type WarCollapseToggleDetail } from './collapse-types.js';
import { previewLines, preview, updatePreview, syncPreviewObserver, measure, animationDuration, runMotion, keyframes } from './collapse-animation.js';
import { type PropertyValues } from 'lit';
import { willUpdate, firstUpdated, updated } from './collapse-lifecycle.js';
import { syncLang, reportLocale } from './collapse-messages.js';
import { announceState } from './collapse-accessibility.js';
import { renderIcon, render } from './collapse-render.js';
import { updateEmptyState } from './collapse-data.js';
import { CollapseBaseBehavior2 } from './collapse-base-behavior-2.js';
import type { WarCollapse } from './war-collapse.js';

/** Behavior group 3 of the collapse. */
export class CollapseBaseBehavior3 extends CollapseBaseBehavior2 {
  protected readonly onPointerEnter = (event: PointerEvent): void => handlePointerEnter(getCollapseHost(this), event);

  protected readonly onPointerLeave = (event: PointerEvent): void => handlePointerLeave(getCollapseHost(this), event);

  protected readonly onFocus = (event: FocusEvent): void => handleFocus(getCollapseHost(this), event);

  protected readonly onHash = (): void => handleHash(getCollapseHost(this));

  protected readonly onPointerDown = (event: PointerEvent): void => handlePointerDown(getCollapseHost(this), event);

  protected readonly onPointerUp = (event: PointerEvent): void => handlePointerUp(getCollapseHost(this), event);

  protected get storageKey(): string { return storageKey(getCollapseHost(this)); }

  protected loadOpen(): boolean | undefined { return loadOpen(getCollapseHost(this)); }

  protected saveOpen(): void { saveOpen(getCollapseHost(this)); }

  protected syncHash(detail: WarCollapseToggleDetail): void { syncHash(getCollapseHost(this), detail); }

  protected readonly onInvalid = (event: Event): void => {
    if (
      !(event.target instanceof HTMLElement) ||
      event.target.closest('war-collapse') !== (this as unknown as object | null)
    )
      return;
    const field = event.target;
    if (!(
      field instanceof HTMLInputElement ||
      field instanceof HTMLSelectElement ||
      field instanceof HTMLTextAreaElement
    ))
      return;
    const first = Array.from(field.form?.elements ?? []).find(
      (control) =>
        (control instanceof HTMLInputElement ||
          control instanceof HTMLSelectElement ||
          control instanceof HTMLTextAreaElement) &&
        control.willValidate &&
        !control.validity.valid,
    );
    if (first !== field) return;
    void getCollapseHost(this).request(true, 'property').then((opened) => {
      if (opened && field.isConnected) field.focus();
    });
  };

  protected get previewLines(): number { return previewLines(getCollapseHost(this)); }

  protected get preview(): boolean { return preview(getCollapseHost(this)); }

  protected updatePreview(): void { updatePreview(getCollapseHost(this)); }

  protected observePreview(): void { syncPreviewObserver(getCollapseHost(this)); }

  protected measure(element: HTMLElement | null): number { return measure(getCollapseHost(this), element); }

  protected get animationDuration(): number { return animationDuration(getCollapseHost(this)); }

  protected override willUpdate(changed: PropertyValues<WarCollapse>): void { willUpdate(getCollapseHost(this), changed); }

  /** `locale` is the language of this element: it sets lang and refreshes at once. */
  protected syncLang(): void { syncLang(getCollapseHost(this)); }

  protected reportLocale(): void { reportLocale(getCollapseHost(this)); }

  protected override firstUpdated(): void { firstUpdated(getCollapseHost(this)); }

  protected override updated(changed: PropertyValues<WarCollapse>): void { updated(getCollapseHost(this), changed); }

  protected announceState(open: boolean): void { announceState(getCollapseHost(this), open); }

  protected async runMotion(detail: WarCollapseToggleDetail): Promise<boolean> { return runMotion(getCollapseHost(this), detail); }

  protected keyframes(from: number, to: number, open: boolean): Keyframe[] { return keyframes(getCollapseHost(this), from, to, open); }

  protected renderIcon() { return renderIcon(getCollapseHost(this)); }

  protected readonly updateEmptyState = (): void => updateEmptyState(getCollapseHost(this));

  protected override render() { return render(getCollapseHost(this)); }
}
