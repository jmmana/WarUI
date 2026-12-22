/**
 * WarFileUploader with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as dialogs from './features/dialogs.js';
import * as upload from './features/upload.js';
import { WarFileUploader } from './war-file-uploader.js';

provideFeatures(WarFileUploader, { dialogs, upload });

export * from './war-file-uploader.js';
