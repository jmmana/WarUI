import { type TemplateResult, html, nothing } from 'lit';
import { inPlaceEditorCount, inPlaceEditorText } from './in-place-editor-model.js';
import { renderAutocompleteField, renderCheckboxField, renderCompoundField, renderKeyValueField, renderRatingField, renderRichTextField, renderSelectField, renderTagsField, type FieldListeners } from './in-place-editor-fields.js';
import { getInPlaceEditorHost, type InPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseRender } from './in-place-editor-base-render.js';

/** Counter and field template of the in-place editor. */
export abstract class InPlaceEditorBaseField extends InPlaceEditorBaseRender {
  private renderCounter(): TemplateResult {
    const host = getInPlaceEditorHost(this);
    const n = inPlaceEditorCount(
      inPlaceEditorText(host.draft ?? ''),
      host.countBy,
    );
    return html`<div class="counter" part="counter" aria-live="polite">
      ${
        host.maxLength !== undefined
          ? this.msg('count', { count: n, max: host.maxLength })
          : inPlaceEditorText(n)
      }
    </div>`;
  }


  private renderField(
    input: (type: string, extra?: Record<string, unknown>) => TemplateResult,
    label: string,
    invalid: boolean,
  ): TemplateResult {
    const host = getInPlaceEditorHost(this);
    const listen: FieldListeners = {
      key: (e: KeyboardEvent) => host.onFieldKey(e),
      blur: (e: FocusEvent) => host.onBlurOut(e),
    };
    switch (host.type) {
      case 'textarea':
        return this.renderTextareaField(host, label, invalid, listen);
      case 'select':
        return renderSelectField(host, label, listen);
      case 'boolean':
      case 'switch':
        return renderCheckboxField(host, label, listen);
      case 'rating':
        return renderRatingField(host, label, listen);
      case 'richtext':
        return renderRichTextField(host, label, listen);
      case 'tags':
      case 'list':
        return renderTagsField(host, label, listen);
      case 'autocomplete':
        return renderAutocompleteField(host, label, listen);
      case 'compound':
        return renderCompoundField(host, listen);
      case 'keyvalue':
        return renderKeyValueField(host, label, listen);
      case 'secret':
        return html`<span class="row"
          >${input(host.revealed ? 'text' : 'password', { autocomplete: 'off' })}
          ${host.reveal ? html`<button type="button" @click=${() => this.setRevealed(!host.revealed)}>${host.revealed ? this.msg('hide') : this.msg('reveal')}</button>` : nothing}</span
        >`;
      default:
        return this.renderNativeField(input, host.type);
    }
  }

  /** The native input of the simple types, with the options some of them need. */
  private renderNativeField(
    input: (type: string, extra?: Record<string, unknown>) => TemplateResult,
    type: string,
  ): TemplateResult {
    switch (type) {
      case 'date':
        return input('date');
      case 'time':
        return input('time');
      case 'datetime':
        return input('datetime-local');
      case 'range':
        return input('range');
      case 'color':
        return input('color');
      case 'file':
        return input('file');
      case 'number':
        return input('number');
      case 'email':
        return input('email', { autocomplete: 'email' });
      case 'tel':
        return input('tel');
      case 'url':
        return input('url');
      default:
        return input('text');
    }
  }

  /** The multi-line text field. */
  private renderTextareaField(
    host: InPlaceEditorHost,
    label: string,
    invalid: boolean,
    listen: FieldListeners,
  ): TemplateResult {
    return html`<textarea
      class="field"
      part="editor"
      rows=${host.rows}
      .value=${inPlaceEditorText(host.draft ?? '')}
      maxlength=${host.maxLength ?? nothing}
      aria-label=${label || nothing}
      aria-invalid=${invalid ? 'true' : 'false'}
      @input=${(e: Event) => this.setDraft((e.target as HTMLTextAreaElement).value)}
      @keydown=${listen.key}
      @blur=${listen.blur}
    ></textarea>`;
  }
}
