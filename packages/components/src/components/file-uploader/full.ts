/**
 * WarFileUploader with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as checks from './features/checks.js';
import * as dialogs from './features/dialogs.js';
import * as pageInput from './features/page-input.js';
import * as upload from './features/upload.js';
import { WarFileUploader } from './war-file-uploader.js';

provideFeatures(WarFileUploader, { checks, dialogs, pageInput, upload });

export * from './war-file-uploader.js';
