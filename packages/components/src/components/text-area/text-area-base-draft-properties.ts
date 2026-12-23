import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseAnnotationProperties } from './text-area-base-annotation-properties.js';

/** Draft, attachment and upload properties of the text area.
 *
 * @attr {string} send-on-enter - Enter behavior (`enter`, `mod-enter`, `ctrl-enter`, `meta-enter`, `shift-enter`, `none`).
 * @attr {boolean} clear-on-send - Clears draft and attachments after an uncanceled `war-text-area-send`.
 * @attr {boolean | number} autosave - Auto-saves drafts at an interval (default 1000ms when `true`).
 * @attr {string} draft-key - Storage key for persisting and restoring drafts.
 * @attr {'idle' | 'unsaved' | 'saving' | 'saved' | 'error'} save-state - External save status shown in the indicator.
 * @attr {number | string} saved-at - Timestamp for the last successful save.
 * @attr {boolean} attachable - Enables file attachments and previews outside chat mode.
 * @attr {number} max-files - Maximum number of attached files allowed.
 * @attr {number} max-file-size - Maximum size per attachment in bytes.
 * @attr {boolean | 'attachment' | 'inline'} paste-images - Accepts pasted clipboard images as attachments or inline markers.
 * @attr {number} max-images - Maximum number of pasted/attached images.
 */
export abstract class TextAreaBaseDraftProperties extends TextAreaBaseAnnotationProperties {
  static override properties: PropertyDeclarations = {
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

  declare sendOnEnter:
    | boolean
    | 'enter'
    | 'mod-enter'
    | 'ctrl-enter'
    | 'meta-enter'
    | 'shift-enter'
    | 'none'
    | undefined;

  declare attachments: readonly {
    id: string;
    name: string;
    size: number;
    type?: string;
    file?: File;
    previewUrl?: string;
    alt?: string;
    status?: 'pending' | 'uploading' | 'uploaded' | 'error';
    error?: string;
    inlineMarker?: string;
  }[];

  declare clearOnSend: boolean;

  declare autosave: boolean | number;

  declare draftKey: string;

  declare draftStorage:
    | {
        getItem(key: string): string | null | Promise<string | null>;
        setItem(key: string, value: string): void | Promise<void>;
        removeItem(key: string): void | Promise<void>;
      }
    | undefined;

  declare saveState: 'idle' | 'unsaved' | 'saving' | 'saved' | 'error';

  declare savedAt: number | string | undefined;

  declare attachable: boolean;

  declare maxFiles: number | undefined;

  declare maxFileSize: number | undefined;

  declare pasteImages: boolean | 'attachment' | 'inline';

  declare maxImages: number | undefined;

  declare imagePasteHandler:
    | ((
        file: File,
        attachment: {
          id: string;
          name: string;
          size: number;
          type?: string;
          file?: File;
          previewUrl?: string;
          alt?: string;
        },
      ) =>
        | Promise<{ url?: string; alt?: string; inlineMarker?: string } | void>
        | { url?: string; alt?: string; inlineMarker?: string }
        | void)
    | undefined;

  declare uploadHandler:
    | ((attachment: {
        id: string;
        name: string;
        size: number;
        type?: string;
        file?: File;
      }) => Promise<{
        previewUrl?: string;
        status?: 'pending' | 'uploading' | 'uploaded' | 'error';
        error?: string;
      } | void>)
    | undefined;

  constructor() {
    super();
    this.sendOnEnter = undefined;
    this.attachments = [];
    this.clearOnSend = true;
    this.autosave = false;
    this.draftKey = '';
    this.draftStorage = undefined;
    this.saveState = 'idle';
    this.savedAt = undefined;
    this.attachable = false;
    this.maxFiles = undefined;
    this.maxFileSize = undefined;
    this.pasteImages = false;
    this.maxImages = undefined;
    this.imagePasteHandler = undefined;
    this.uploadHandler = undefined;
  }

}
