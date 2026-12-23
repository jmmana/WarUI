/** WarTextArea with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarTextArea } from './war-text-area.js';
import * as emoji from './features/emoji.js';
import * as diagnostics from './features/diagnostics.js';
import * as find from './features/find.js';
import * as versions from './features/versions.js';
import * as annotations from './features/annotations.js';
import * as recentValues from './features/recent-values.js';
import * as api from './features/api.js';
import * as toolbar from './features/toolbar.js';
import * as mentions from './features/mentions.js';
import * as attachments from './features/attachments.js';
import * as transform from './features/transform.js';
import * as importFile from './features/import-file.js';

provideFeatures(WarTextArea, { emoji, diagnostics, find, versions, annotations, recentValues, api, toolbar, transform, importFile, mentions, attachments });

export * from './war-text-area.js';
