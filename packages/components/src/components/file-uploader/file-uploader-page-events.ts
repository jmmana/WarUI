import type { FileUploaderHost } from './file-uploader-host.js';
import { renameFile } from './logic.js';

/** Creates the paste, page drag and page drop handlers of the uploader. */
export function createPageHandlers(host: FileUploaderHost) {
  const paste = (event: ClipboardEvent): void => {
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
  };
  const over = (event: DragEvent): void => {
    if (!host.pageDrop || host.disabled) return;
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    host.pageDragging = true;
  };
  const end = (): void => {
    host.pageDragging = false;
  };
  const drop = (event: DragEvent): void => {
    if (!host.pageDrop) return;
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    host.pageDragging = false;
    host.addFiles(Array.from(event.dataTransfer.files));
  };
  const leave = (event: DragEvent): void => {
    if (event.relatedTarget === null) end();
  };
  return { paste, over, drop, leave };
}
