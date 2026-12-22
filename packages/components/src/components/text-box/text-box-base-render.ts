import { type PropertyValues } from 'lit';
import { willUpdate, adoptServerText, referencedText, updated, announceLength, firstUpdated } from './text-box-lifecycle.js';
import { getTextBoxHost } from './text-box-host.js';
import { showsInvalid } from './text-box-appearance.js';
import { renderInput, render } from './text-box-render.js';
import { TextBoxApiBase } from './text-box-base-api.js';

/** Holds the update and render members of the text box. */
export class TextBoxRenderBase extends TextBoxApiBase {
  protected override willUpdate(changed: PropertyValues): void { willUpdate(getTextBoxHost(this), changed); }

  /**
   * Before the first client render the shadow root only holds an input when the
   * server rendered it; text differing from its markup was typed by the user.
   * @exception default-path
   */
  protected adoptServerText(): void { adoptServerText(getTextBoxHost(this)); }

  protected referencedText(ids: string | null): string { return referencedText(getTextBoxHost(this), ids); }

  protected get showsInvalid(): boolean { return showsInvalid(getTextBoxHost(this)); }

  protected override updated(changed: PropertyValues): void { updated(getTextBoxHost(this), changed); }

  /** Announces the room left near the limit, once typing pauses. @exception default-path */
  protected announceLength(): void { announceLength(getTextBoxHost(this)); }

  protected override firstUpdated(): void { firstUpdated(getTextBoxHost(this)); }

  protected renderInput(id: string, name: string | null, invalid: boolean, message: string, describedBy: string,) { return renderInput(getTextBoxHost(this), id, name, invalid, message, describedBy); }

  override render() { return render(getTextBoxHost(this)); }
}
