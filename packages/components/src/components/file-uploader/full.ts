/**
 * WarFileUploader with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as dialogs from './features/dialogs.js';
import { WarFileUploader } from './war-file-uploader.js';

provideFeatures(WarFileUploader, { dialogs });

export * from './war-file-uploader.js';
