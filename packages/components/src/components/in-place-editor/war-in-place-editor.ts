import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { inPlaceEditorStyles } from './in-place-editor-styles.js';
import { inPlaceEditorText } from './in-place-editor-model.js';
import { defineFeatures, featureModule } from '../../base/features.js';
import type { WarInPlaceEditorField, WarInPlaceEditorSaveContext, WarInPlaceEditorSnapshot } from './in-place-editor-types.js';

export type {
  WarInPlaceEditorField,
  WarInPlaceEditorSaveContext,
  WarInPlaceEditorSnapshot,
};






import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseValueProperties } from './in-place-editor-base-value-properties.js';

/**
 * Shows a value as text and turns it into an editor in place.
 *
 * @tag war-in-place-editor
 * @fires war-editstart - Editing began.
 * @fires war-editend - Editing ended; detail has the reason.
 * @fires war-change - The saved value changed.
 * @fires war-input - The draft changed.
 * @fires war-beforesave - A save is about to start; cancelable.
 * @fires war-save - The value was saved.
 * @fires war-saveerror - A save failed.
 * @fires war-validate - Validation finished.
 * @fires war-undo - A change was undone or redone.
 * @fires war-conflict - The server version differs.
 * @fires war-editingchange - Request to change the editing state.
 * @slot display - Replaces the display content.
 * @slot editor - Replaces the built-in editor.
 * @slot empty - Shown when there is no value.
 * @slot tooltip - Content of the hover tip.
 * @csspart display - The display button.
 * @csspart editor - The editor field.
 * @csspart error - The error text.
 * @csspart buttons - The save and cancel buttons.
 */
export class WarInPlaceEditor extends InPlaceEditorBaseValueProperties {
  static readonly suffix = 'in-place-editor';


  /** Loaded when one of their properties is set; `in-place-editor/full` loads all. */
  static override features = defineFeatures({
    mask: {
      props: { mask: '', allowedChars: '' },
      load: () => import('./features/mask.js'),
    },
    editor: {
      props: { editing: false },
      load: () => import('./features/editor.js'),
    },
  });


  static override styles = [WarKitElement.styles as never, inPlaceEditorStyles];




  /** The resolved writing direction of this control. */
  protected override get direction(): 'ltr' | 'rtl' {
    const declared = this.closest('[dir]')?.getAttribute('dir');
    return declared === 'rtl' || declared === 'ltr'
      ? declared
      : super.direction;
  }


  /** The states used for visual regression references. */
  static readonly referenceStates = [
    'display',
    'editing',
    'saving',
    'error',
    'disabled',
  ] as const;


  // Lifecycle ---------------------------------------------------------------

  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getInPlaceEditorHost(this);
    super.connectedCallback();
    if (this.group) host.joinGroup();
    host.lastSaved = this.value;
    if (this.defaultEditing && !this.editing) this.editing = true;
    this.registerForm?.(this);
    const prefs = this.load<{ density?: string; truncate?: boolean } | null>(
      null,
    );
    if (prefs?.density)
      this.density = prefs.density as 'compact' | 'comfortable' | 'spacious';
    if (prefs?.truncate !== undefined) this.truncate = prefs.truncate;
    host.formOwner = this.closest('form');
    host.formOwner?.addEventListener('formdata', host.onFormData);
  }


  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    const host = getInPlaceEditorHost(this);
    super.disconnectedCallback();
    host.leaveGroup();
    host.formOwner?.removeEventListener('formdata', host.onFormData);
    this.destroy();
  }


  override retry(): void {
    const host = getInPlaceEditorHost(this);
    super.retry();
    this.errorMessage = '';
    host.errors = [];
    const again = host.lastAction;
    if (again) again();
    else this.requestUpdate();
  }


  static editAll(editors: Iterable<WarInPlaceEditor>): void {
    for (const editor of editors) editor.startEdit();
  }


  static async saveAll(
    editors: Iterable<WarInPlaceEditor>,
  ): Promise<boolean[]> {
    const results: boolean[] = [];
    for (const editor of editors) results.push(await editor.save());
    return results;
  }


  static cancelAll(editors: Iterable<WarInPlaceEditor>): void {
    for (const editor of editors) editor.cancel();
  }


  override focus(options?: FocusOptions): void {
    const target = this.shadowRoot?.querySelector(
      this.editing ? '.field' : '.display',
    ) as HTMLElement | null;
    if (target) target.focus(options);
    else super.focus(options);
  }


  /** Adds the outside-press listener and finishes the first render setup. */
  protected override firstUpdated(): void {
    const host = getInPlaceEditorHost(this);
    const doc = this.ownerDocument;
    doc.addEventListener('pointerdown', host.onOutside);
    host.cleanups.push(() =>
      doc.removeEventListener('pointerdown', host.onOutside),
    );
  }


  /** Prepares the draft when editing starts from a property change. */
  protected override willUpdate(changed: PropertyValues): void {
    const host = getInPlaceEditorHost(this);
    super.willUpdate(changed);
    if (changed.has('editing') && this.editing && !host.draftReady) {
      host.draft = host.toDraft(this.value);
      host.draftReady = true;
      host.focusPending = true;
    }
    if (changed.has('editing') && !this.editing) host.draftReady = false;
    if (changed.has('group') && changed.get('group') !== undefined) {
      host.leaveGroup();
      if (this.group) host.joinGroup();
    }
  }


  /** Selects part of the field text, as `selectOnStart` asks. */
  private selectFieldText(): void {
    const field = this.shadowRoot?.querySelector(
      '.field',
    ) as HTMLInputElement | null;
    if (field && 'select' in field && typeof field.value === 'string') {
      try {
        if (this.selectOnStart === 'all') field.select();
        else if (this.selectOnStart === 'end')
          field.setSelectionRange(field.value.length, field.value.length);
        else if (this.selectOnStart === 'start') field.setSelectionRange(0, 0);
      } catch {
        // Some input types have no selection.
      }
    }
  }

  /** Sizes the field to its draft with `autoWidth` and `autosize`. */
  private fitFieldSize(): void {
    const host = getInPlaceEditorHost(this);
    if (this.autoWidth) {
      const box = this.shadowRoot?.querySelector('input.field');
      if (box instanceof HTMLInputElement && box.type === 'text')
        box.setAttribute(
          'size',
          String(Math.max(4, inPlaceEditorText(host.draft).length + 1)),
        );
    }
    if (this.autosize) {
      const area = this.shadowRoot?.querySelector(
        'textarea',
      ) as HTMLTextAreaElement | null;
      if (area) {
        area.setAttribute(
          'rows',
          inPlaceEditorText(
            Math.max(
              this.rows,
              inPlaceEditorText(host.draft).split('\n').length,
            ),
          ),
        );
      }
    }
  }

  /** Announces locale changes and syncs focus and state after an update. */
  protected override updated(changed: PropertyValues): void {
    const host = getInPlaceEditorHost(this);
    super.updated(changed);
    if (changed.has('locale') && changed.get('locale') !== undefined)
      this.send('localechange', { locale: this.locale });
    this.setAttribute('data-animation', this.animation);
    this.setAttribute('data-resize', this.resizeMode);
    this.style.setProperty(
      '--war-in-place-editor-duration',
      `${this.duration}ms`,
    );
    this.setAttribute('data-state', this.getState());
    if (this.minWidth)
      this.style.setProperty(
        '--war-in-place-editor-min-width',
        `${this.minWidth}px`,
      );
    // Waits for the `editor` feature: there is no field to focus before it.
    if (this.editing && host.focusPending && featureModule(this, 'editor')) {
      host.focusPending = false;
      this.focusField();
      this.selectFieldText();
    }
    this.fitFieldSize();
  }

  /**
   * Applies the saved value to many editors at once.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a06.test.ts.
   */
  bulkEdit(
    targets: Iterable<WarInPlaceEditor>,
    value: unknown = this.value,
  ): number {
    let count = 0;
    for (const target of targets) {
      if ((target as unknown) !== this && target.editable) {
        target.value = value;
        count++;
      }
    }
    this.send('bulk', { count });
    return count;
  }
}

defineWarElement('in-place-editor', WarInPlaceEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-in-place-editor': WarInPlaceEditor;
  }
}
