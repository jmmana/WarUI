/** Bridges between WarFileUploader and form libraries or typed listeners. */
import type {
  WarFileUploader,
  WarFileUploaderItem,
  WarFileUploaderReject,
} from './war-file-uploader.js';

export interface WarFileUploaderEventMap {
  'war-files-add': CustomEvent<{
    files: File[];
    items: WarFileUploaderItem[];
  }>;
  'war-files-reject': CustomEvent<{ rejected: WarFileUploaderReject[] }>;
  'war-file-remove': CustomEvent<{ id: string }>;
  'war-file-uploaded': CustomEvent<{ id: string; response: unknown }>;
  'war-file-failed': CustomEvent<{ id: string; error: string }>;
}

/** Adds a listener with a typed detail and returns its remover. */
export function onUploader<K extends keyof WarFileUploaderEventMap>(
  element: HTMLElement,
  type: K,
  listener: (event: WarFileUploaderEventMap[K]) => void,
): () => void {
  const own = listener as EventListener;
  element.addEventListener(type, own);
  return () => {
    element.removeEventListener(type, own);
  };
}

/** The shape form libraries expect from a controlled field. */
export function connectField(
  element: WarFileUploader,
  field: {
    onChange(files: File[]): void;
    onBlur?(): void;
  },
): () => void {
  const change = (): void => {
    void element.updateComplete.then(() => {
      field.onChange(element.items.flatMap((i) => (i.file ? [i.file] : [])));
    });
  };
  const blur = (): void => {
    field.onBlur?.();
  };
  const names = ['war-files-add', 'war-file-remove', 'war-files-clear'];
  for (const name of names) element.addEventListener(name, change);
  element.addEventListener('focusout', blur);
  return () => {
    for (const name of names) element.removeEventListener(name, change);
    element.removeEventListener('focusout', blur);
  };
}
