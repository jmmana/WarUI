import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import './viewer-extend.js';
import './viewer-formats.js';
import { formatFromHint } from './viewer-format.js';
import './viewer-loader.js';
import './viewer-styles.js';
import { WarDocumentViewerError } from './viewer-types.js';
import './viewer-render-math.js';
import './viewer-render.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import './document-viewer-loading.js';

/** Executes rejectDroppedFile for WarDocumentViewer. */
export function rejectDroppedFile(host: DocumentViewerHost, error: WarDocumentViewerError): void {
  host.rejection = error;
  host.lastError = error;
  host.emit('loaderror', { loadId: host.loadId, error, rejected: true });

}

/** Validates a chosen or dropped file, then opens it. */
export async function openDroppedFile(host: DocumentViewerHost, file: File): Promise<void> {
  host.emit('fileopen', { file, name: file.name, size: file.size });
  if (host.maxFileSize > 0 && file.size > host.maxFileSize)
    return rejectDroppedFile(host, 
      new WarDocumentViewerError('too-large', 'The file is too large.'),
    );
  if (host.acceptedTypes.length) {
    const ext = file.name.split('.').pop() ?? '';
    const format = formatFromHint(file.type) ?? formatFromHint(ext);
    const ok = host.acceptedTypes.some((entry) => {
      if (entry === '*' || entry === '*/*') return true;
      if (entry.endsWith('/*'))
        return file.type.startsWith(entry.slice(0, -1));
      const wanted = formatFromHint(entry);
      return wanted !== null && wanted === format;
    });
    if (!ok)
      return rejectDroppedFile(host, 
        new WarDocumentViewerError(
          'unsupported-type',
          'That file type is not accepted.',
        ),
      );
  }
  await host.load(file).catch(() => undefined);

}

/** Handles handleFilePick for WarDocumentViewer. */
export function handleFilePick(host: DocumentViewerHost, event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) void openDroppedFile(host, file);

}

/** Handles handleDragEnter for WarDocumentViewer. */
export function handleDragEnter(host: DocumentViewerHost, event: DragEvent): void {
  const internals = getDocumentViewerInternals(host);
  if (!host.allowDrop) return;
  event.preventDefault();
  internals.dragDepth += 1;
  host.dragging = true;

}

/** Handles handleDragOver for WarDocumentViewer. */
export function handleDragOver(host: DocumentViewerHost, event: DragEvent): void {
  if (host.allowDrop) event.preventDefault();

}

/** Handles handleDragLeave for WarDocumentViewer. */
export function handleDragLeave(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  if (!host.allowDrop) return;
  internals.dragDepth = Math.max(0, internals.dragDepth - 1);
  if (!internals.dragDepth) host.dragging = false;

}

/** Handles handleFileDrop for WarDocumentViewer. */
export function handleFileDrop(host: DocumentViewerHost, event: DragEvent): void {
  const internals = getDocumentViewerInternals(host);
  if (!host.allowDrop) return;
  event.preventDefault();
  internals.dragDepth = 0;
  host.dragging = false;
  const file = event.dataTransfer?.files?.[0];
  if (!file)
    return rejectDroppedFile(host, 
      new WarDocumentViewerError('source', 'Only files can be dropped here.'),
    );
  void openDroppedFile(host, file);

}
