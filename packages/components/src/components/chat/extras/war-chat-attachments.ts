import { WarChatExtra, extraStyles } from './base.js';
import { type ChatAttachment, type AttachmentRules, validateAttachment, type AttachmentProblem, formatBytes } from './core.js';
import { html, nothing } from 'lit';
import { listStyles } from './input-list-styles.js';

/**
 * Attachment chips with pick, paste and drop, validation and upload progress (CHAT-A05-F05, F06).
 * The component never uploads: the host sets `progress` and `error` on each attachment.
 * @tag war-chat-attachments
 * @attr accept - Accepted types, e.g. `image/*,.pdf`.
 * @attr max-size - Largest file in bytes.
 * @attr max-count - Largest number of attachments.
 * @fires war-chat-attach - `detail: { files: File[] }` for the accepted files.
 * @fires war-chat-attach-rejected - `detail: { name, problem }`.
 * @fires war-chat-attach-remove - `detail: { id }`.
 * @csspart list - The chip list.
 * @csspart chip - One attachment.
 * @csspart name - File name.
 * @csspart remove - Remove button.
 * @csspart progress - Upload progress bar.
 * @csspart error - Error text.
 * @csspart drop - Drop hint.
 * @csspart pick - Attach button.
 */
export class WarChatAttachments extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles, listStyles];
  static override properties = {
    ...WarChatExtra.properties,
    items: { attribute: false },
    accept: { type: String },
    maxSize: { type: Number, attribute: 'max-size' },
    maxCount: { type: Number, attribute: 'max-count' },
    multiple: { type: Boolean },
    dragging: { type: Boolean, reflect: true },
    notice: { state: true },
  };
  declare items: ChatAttachment[];
  declare accept: string;
  declare maxSize: number | undefined;
  declare maxCount: number | undefined;
  declare multiple: boolean;
  declare dragging: boolean;
  declare notice: string;

  constructor() {
    super();
    this.items = [];
    this.accept = '';
    this.multiple = true;
    this.dragging = false;
    this.notice = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('dragover', this.onDragOver);
    this.addEventListener('dragleave', this.onDragLeave);
    this.addEventListener('drop', this.onDrop);
    this.addEventListener('paste', this.onPaste);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('dragover', this.onDragOver);
    this.removeEventListener('dragleave', this.onDragLeave);
    this.removeEventListener('drop', this.onDrop);
    this.removeEventListener('paste', this.onPaste);
    super.disconnectedCallback();
  }

  private readonly onDragOver = (e: DragEvent) => {
    if (!e.dataTransfer?.types.includes('Files')) return;
    e.preventDefault();
    this.dragging = true;
  };
  private readonly onDragLeave = () => {
    this.dragging = false;
  };
  private readonly onDrop = (e: DragEvent) => {
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault();
    this.dragging = false;
    this.add([...e.dataTransfer.files]);
  };
  private readonly onPaste = (e: ClipboardEvent) => {
    const files = [...(e.clipboardData?.files ?? [])];
    if (!files.length) return;
    e.preventDefault();
    this.add(files);
  };

  private rules(): AttachmentRules {
    return {
      accept: this.accept,
      maxSize: this.maxSize,
      maxCount: this.maxCount,
    };
  }

  /** Validates and announces the files; accepted ones are reported through `war-chat-attach`. */
  add(files: File[]): File[] {
    const accepted: File[] = [];
    const problems: string[] = [];
    for (const file of files) {
      const problem = validateAttachment(
        file,
        this.rules(),
        this.items.length + accepted.length,
      );
      if (problem) {
        problems.push(this.problemText(file, problem));
        this.emit('chat-attach-rejected', { name: file.name, problem });
      } else accepted.push(file);
    }
    this.notice = problems.join('. ');
    if (accepted.length) this.emit('chat-attach', { files: accepted });
    return accepted;
  }

  private problemText(
    file: { name: string },
    problem: AttachmentProblem,
  ): string {
    const t = this.t;
    return problem === 'too-large'
      ? this.f(t.tooLarge, { name: file.name, max: formatBytes(this.maxSize ?? 0, this.tongue) })
      : problem === 'wrong-type'
        ? this.f(t.wrongType, { name: file.name })
        : this.f(t.tooMany, { max: this.maxCount ?? 0 });
  }

  protected override render() {
    const t = this.t;
    return html`<button
        part="pick"
        type="button"
        @click=${() => this.shadowRoot?.querySelector<HTMLInputElement>('input')?.click()}
      >
        ${t.attach}</button
      ><input
        type="file"
        tabindex="-1"
        aria-hidden="true"
        .accept=${this.accept}
        ?multiple=${this.multiple}
        @change=${(e: Event) => {
          const input = e.target as HTMLInputElement;
          this.add([...(input.files ?? [])]);
          input.value = '';
        }}
      />
      <span part="drop">${t.dropHere}</span>
      <ul part="list">
        ${this.items.map(
          (a) => html`<li part="chip" data-id=${a.id}>
            <span part="name" title=${a.name}>${a.name}</span>
            <span>${formatBytes(a.size, this.tongue)}</span>
            ${a.progress !== undefined && !a.error
              ? html`<progress
                  part="progress"
                  max="1"
                  .value=${a.progress}
                  aria-label=${this.f(t.uploading, {
                    name: a.name,
                    percent: Math.round(a.progress * 100),
                  })}
                ></progress>`
              : nothing}
            ${a.error
              ? html`<span part="error" role="alert"
                  >${this.f(t.uploadFailed, { name: a.name })}</span
                >`
              : nothing}
            <button
              part="remove"
              type="button"
              aria-label=${this.f(t.removeFile, { name: a.name })}
              @click=${() => this.emit('chat-attach-remove', { id: a.id })}
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </li>`,
        )}
      </ul>
      <span role="status" aria-live="polite">${this.notice}</span>`;
  }
}
