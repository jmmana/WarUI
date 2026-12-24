import { FileUploaderProperties1 } from './file-uploader-properties-1.js';
import { FileUploaderProperties2 } from './file-uploader-properties-2.js';
import { FileUploaderProperties3 } from './file-uploader-properties-3.js';
import { FileUploaderProperties4 } from './file-uploader-properties-4.js';
import type { CSSResultGroup } from 'lit';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { uploaderStyles } from './styles.js';
import { en as fileUploaderEnglish } from '@warlockcode/warui-core/i18n/messages/file-uploader';
import { registerMessages } from '../../base/messages.js';

export type { WarFileUploaderItem, WarFileUploaderReject, WarFileUploaderTransport, WarFileUploaderRequest, WarFileUploaderResult, WarFileUploaderDiagnostics } from './file-uploader-types.js';
export { TOKENS } from './file-uploader-constants.js';

registerMessages('file-uploader', 'en', fileUploaderEnglish);

/**
 * File picker with a drop zone and a file list. It does not upload: the
 * application listens for `war-files-add` and reports status and progress.
 *
 * @element war-file-uploader
 * @attr {string} accept - Comma-separated extensions or MIME types.
 * @attr {boolean} multiple - Allows several files.
 * @attr {boolean} disabled - Disables picking, dropping and list actions.
 * @attr {string} label - Accessible name and visible title.
 * @attr {string} hint - Helper text describing the drop zone.
 * @fires {CustomEvent<{files: File[], items: object[]}>} war-files-add - Files were accepted.
 * @fires {CustomEvent<{rejected: object[]}>} war-files-reject - Files were refused.
 * @fires {CustomEvent<{id: string}>} war-file-remove - A file was removed.
 * @fires {CustomEvent<{id: string}>} war-file-retry - A failed file should be retried.
 * @fires {CustomEvent<void>} war-files-clear - The list was cleared.
 * @fires {CustomEvent<{value: string[]}>} war-change - The ids of finished files changed.
 * @slot - Extra content per file: a child with `slot="item-<file name>"`.
 * @csspart dropzone - The drop target and picker button.
 * @csspart item - One file row.
 * @csspart error - An error message.
 */
export class WarFileUploader extends FileUploaderProperties4 {

  static formAssociated = true;
  static override properties = {
    ...FileUploaderProperties1.properties,
    ...FileUploaderProperties2.properties,
    ...FileUploaderProperties3.properties,
    ...FileUploaderProperties4.properties,
  };

  static override styles: CSSResultGroup = [WarElement.styles, uploaderStyles];

  /** Loaded when first needed; `file-uploader/full` loads it up front. */
  static override features = defineFeatures({
    upload: {
      props: { action: '', signer: undefined, transport: undefined },
      load: () => import('./features/upload.js'),
    },
    pageInput: {
      props: { pasteFiles: false, pageDrop: false },
      load: () => import('./features/page-input.js'),
    },
    checks: {
      props: {
        warnSize: 0,
        sniffType: false,
        imageRules: {},
        mediaRules: {},
        documentRules: {},
        scanHook: undefined,
        validators: [],
      },
      load: () => import('./features/checks.js'),
    },
    dialogs: {
      props: { dialog: undefined },
      load: () => import('./features/dialogs.js'),
    },
  });
}

defineWarElement('file-uploader', WarFileUploader);
