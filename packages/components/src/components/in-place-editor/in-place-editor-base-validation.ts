import type * as Mask from './features/mask.js';
import { type WarInPlaceEditorRules, inPlaceEditorText, inPlaceEditorCheckRules, inPlaceEditorIsEmail, inPlaceEditorNormalizeUrl } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseHistory } from './in-place-editor-base-history.js';

/** Validation, drafts and lookups of the in-place editor. */
export abstract class InPlaceEditorBaseValidation extends InPlaceEditorBaseHistory {
  // Validation -------------------------------------------------------------------

  private get rules(): WarInPlaceEditorRules {
    const host = getInPlaceEditorHost(this);
    return {
      required: host.required,
      pattern: host.pattern || undefined,
      min: host.min,
      max: host.max,
      minLength: host.minLength,
      maxLength: host.maxLength,
    };
  }


  /**
   * Runs every rule on a value and returns the messages.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-display.ts, in-place-editor-base-group.ts.
   */
  validate(value: unknown = this.fromDraft(this.draft)): string[] {
    const host = getInPlaceEditorHost(this);
    const errors: string[] = [];
    if (
      host.type === 'duration' &&
      value === null &&
      inPlaceEditorText(host.draft)
    )
      errors.push(this.msg('duration'));
    if (
      host.type === 'location' &&
      value === null &&
      inPlaceEditorText(host.draft)
    )
      errors.push(this.msg('location'));
    if (value === null && !host.required && !errors.length) return errors;
    for (const key of inPlaceEditorCheckRules(value, this.rules))
      errors.push(this.msg(key));
    if (
      host.type === 'email' &&
      value &&
      !inPlaceEditorIsEmail(inPlaceEditorText(value))
    )
      errors.push(this.msg('email'));
    if (
      host.type === 'url' &&
      value &&
      inPlaceEditorNormalizeUrl(inPlaceEditorText(value), host.protocols) ===
        null
    )
      errors.push(this.msg('url'));
    const context = {
      values: host.relatedTo ? { related: host.relatedTo() } : {},
    };
    for (const check of host.validators) {
      const result = check(value, context);
      if (result) errors.push(result);
    }
    const seen = new Set<string>();
    host.errors = errors.filter((e) => !seen.has(e) && seen.add(e));
    host.warnings = host.warningRules
      .map((check) => check(value, context))
      .filter((w): w is string => typeof w === 'string' && w !== '');
    return host.errors;
  }


  private async runValidation(value: unknown): Promise<void> {
    const host = getInPlaceEditorHost(this);
    this.validate(value);
    if (!host.errors.length && host.asyncValidator) {
      host.validating = true;
      this.requestUpdate();
      const controller = new AbortController();
      host.abort = controller;
      try {
        const problem = await host.asyncValidator(value, controller.signal);
        if (problem) host.errors = [problem];
      } catch (error) {
        if (!controller.signal.aborted)
          host.errors = [
            error instanceof Error ? error.message : inPlaceEditorText(error),
          ];
      }
      host.validating = false;
    }
    this.send('validate', { errors: host.errors, valid: !host.errors.length });
  }


  // Input -------------------------------------------------------------------------

  /**
   * Sets the draft as if the user typed it.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-field-view.ts, features/editor.ts.
   */
  setDraft(draft: unknown): void {
    const host = getInPlaceEditorHost(this);
    let next = draft;
    if (typeof draft === 'string') {
      let text = draft;
      const masking = this.feature<typeof Mask>('mask');
      if (host.allowedChars && masking)
        text = masking.filterChars(text, host.allowedChars);
      if (host.mask && masking) text = masking.mask(text, host.mask);
      if (host.maxLength !== undefined && host.type !== 'number')
        text = text.slice(0, host.maxLength);
      next = text;
    }
    host.draft = next;
    host.writeDraft(next);
    this.send('input', { draft: next });
    if (host.validateOn === 'input') this.validate();
    if (host.type === 'autocomplete' || host.loadOptions)
      this.queryLookup(inPlaceEditorText(next));
    if (host.autoSave) {
      this.later('autosave', () => void this.save(), host.autoSaveDelay);
    }
    this.requestUpdate();
  }


  private queryLookup(query: string): void {
    const host = getInPlaceEditorHost(this);
    const source = host.loadOptions;
    if (!source) {
      host.lookup = host.suggestions.filter((s) =>
        s.toLowerCase().includes(query.toLowerCase()),
      );
      return;
    }
    this.later(
      'lookup',
      () => {
        void source(query).then((found) => {
          host.lookup = found;
          this.requestUpdate();
        });
      },
      host.debounce,
    );
  }


  /**
   * Names that match the mention being typed at the end of the draft.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a05.test.ts.
   */
  mentionSuggestions(): string[] {
    const host = getInPlaceEditorHost(this);
    const match = new RegExp(
      `(?:^|\\s)([${host.triggerChars.join('')}])([\\p{L}\\p{N}_]*)$`,
      'u',
    ).exec(inPlaceEditorText(host.draft));
    if (!match) return [];
    const typed = (match[2] ?? '').toLowerCase();
    return host.mentions.filter((name) => name.toLowerCase().startsWith(typed));
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a02.test.ts, in-place-editor-a05.test.ts.
   */
  get lookupResults(): string[] {
    const host = getInPlaceEditorHost(this);
    return [...host.lookup];
  }
}
