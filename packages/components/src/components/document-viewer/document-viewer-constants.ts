import { type TemplateResult } from 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import './viewer-extend.js';
import './viewer-formats.js';
import './viewer-format.js';
import './viewer-loader.js';
import './viewer-styles.js';
import { type WarDocumentViewerErrorCode } from './viewer-types.js';
import './viewer-render-math.js';
import './viewer-render.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
export type WarDocumentViewerTemplateResult = TemplateResult;

export const DEFAULT_MESSAGES: Record<WarDocumentViewerErrorCode, string> = {
  http: 'The server could not deliver the document.',
  network: 'The document could not be reached. Check the connection.',
  cors: 'The browser blocked the request (CORS). The server must allow this origin.',
  timeout: 'The document took too long to load.',
  format: 'The document data is not in a valid format.',
  corrupt: 'The document is damaged or incomplete.',
  'unsupported-type': 'This kind of document cannot be opened.',
  'too-large': 'The document is larger than the allowed size.',
  password: 'The document could not be unlocked.',
  source: 'There is no document to open.',
  decoder: 'The document could not be read.',
};

export const EXTENSION_ACCEPT: Record<string, string> = {
  pdf: '.pdf',
  png: '.png',
  jpeg: '.jpg,.jpeg',
  gif: '.gif',
  webp: '.webp',
  avif: '.avif',
  tiff: '.tif,.tiff',
  svg: '.svg',
  markdown: '.md,.markdown',
  text: '.txt',
};

export const ABORT = (): DOMException =>
  new DOMException('The load was cancelled.', 'AbortError');


export const formatPercent = (loaded: number, total: number | null): number | null =>
  total && total > 0 ? Math.min(100, Math.floor((loaded / total) * 100)) : null;


/** Maps a normalized format name to its MIME type. */
export function mimeOf(format: string): string {
  return detectMime[format] ?? 'application/octet-stream';
}
const detectMime: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  tiff: 'image/tiff',
  svg: 'image/svg+xml',
  markdown: 'text/markdown',
  text: 'text/plain',
};
