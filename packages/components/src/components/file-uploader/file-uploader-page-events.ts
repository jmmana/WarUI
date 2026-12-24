/** Paste and whole-page drop; loads with `pasteFiles` or `pageDrop`. */
import type { FileUploaderHost } from './file-uploader-host.js';
import { renameFile } from './logic.js';

/** Adds the pasted files, naming the unnamed ones. */
export function handlePaste(host: FileUploaderHost, event: ClipboardEvent): void {
  if (!host.pasteFiles) return;
  const files = Array.from(event.clipboardData?.files ?? []).map((f, i) =>
    f.name && f.name !== 'image.png'
      ? f
      : renameFile(
          f,
          `pasted-${String(host.now())}-${String(i + 1)}.${f.type.split('/')[1] ?? 'bin'}`,
        ),
  );
  if (files.length === 0) return;
  event.preventDefault();
  host.addFiles(files);
}

/** Accepts files dragged over the page and shows the overlay. */
export function handlePageDragOver(host: FileUploaderHost, event: DragEvent): void {
  if (!host.pageDrop || host.disabled) return;
  if (!event.dataTransfer?.types.includes('Files')) return;
  event.preventDefault();
  host.pageDragging = true;
}

/** Adds the files dropped anywhere on the page. */
export function handlePageDrop(host: FileUploaderHost, event: DragEvent): void {
  if (!host.pageDrop) return;
  if (!event.dataTransfer?.types.includes('Files')) return;
  event.preventDefault();
  host.pageDragging = false;
  host.addFiles(Array.from(event.dataTransfer.files));
}

/** Hides the overlay once the drag leaves the window. */
export function handlePageLeave(host: FileUploaderHost, event: DragEvent): void {
  if (event.relatedTarget === null) host.pageDragging = false;
}
