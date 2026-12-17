/** Reactive properties of the text area: send, autosave drafts and attachments. */
export const textAreaAttachmentProperties = {
  sendOnEnter: {
    attribute: 'send-on-enter',
    converter: {
      fromAttribute(value: string | null) {
        if (value === null) return 'none';
        const trimmed = value.trim().toLowerCase();
        if (trimmed === '' || trimmed === 'true' || trimmed === 'enter') {
          return 'enter';
        }
        if (trimmed === 'false' || trimmed === 'none' || trimmed === 'off') {
          return 'none';
        }
        return trimmed;
      },
    },
  },
  attachments: { attribute: false },
  clearOnSend: { type: Boolean, attribute: 'clear-on-send' },
  autosave: {
    converter: {
      fromAttribute(value: string | null): boolean | number {
        if (value === null) return false;
        const trimmed = value.trim().toLowerCase();
        if (trimmed === '' || trimmed === 'true') return true;
        if (trimmed === 'false' || trimmed === 'off') return false;
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : true;
      },
    },
  },
  draftKey: { type: String, attribute: 'draft-key' },
  draftStorage: { attribute: false },
  saveState: { type: String, attribute: 'save-state', reflect: true },
  savedAt: { attribute: 'saved-at' },
  attachable: { type: Boolean, reflect: true },
  maxFiles: { type: Number, attribute: 'max-files' },
  maxFileSize: { type: Number, attribute: 'max-file-size' },
  pasteImages: {
    attribute: 'paste-images',
    converter: {
      fromAttribute(value: string | null): boolean | 'attachment' | 'inline' {
        if (value === null) return false;
        const trimmed = value.trim().toLowerCase();
        if (trimmed === '' || trimmed === 'true') return true;
        if (trimmed === 'false' || trimmed === 'off') return false;
        if (trimmed === 'inline' || trimmed === 'attachment') return trimmed;
        return true;
      },
    },
  },
  maxImages: { type: Number, attribute: 'max-images' },
  imagePasteHandler: { attribute: false },
  uploadHandler: { attribute: false },
};
