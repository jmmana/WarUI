/** Copying of the code viewer: one file, all files, and the way out without a clipboard. */
import { joinFiles } from './code-model.js';

/** The text of a file exactly as written. */
function readSource(file: HTMLElement): string {
  const code = file.querySelector('code')?.textContent ?? '';
  return file.hasAttribute('data-newline') ? `${code}\n` : code;
}

/** The file that shows now. */
export function findShownFile(viewer: HTMLElement): HTMLElement | undefined {
  return (
    viewer.querySelector<HTMLElement>(
      '[data-group]:not([hidden]) [data-file]:not([hidden])',
    ) ?? undefined
  );
}

/** Selects the code, so the reader can copy it with the keyboard. */
function selectCode(file: HTMLElement): void {
  const code = file.querySelector('code');
  const selection = window.getSelection();
  if (!code || !selection) return;
  const range = document.createRange();
  range.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(range);
}

/** Writes to the clipboard and says what happened, once. */
async function copy(
  viewer: HTMLElement,
  text: string,
  done: string,
): Promise<boolean> {
  const status = viewer.querySelector<HTMLElement>('[data-copy-status]');
  if (!status) return false;
  status.textContent = '';
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = done;
    return true;
  } catch {
    const file = findShownFile(viewer);
    if (file) selectCode(file);
    status.textContent = 'Press Ctrl+C to copy';
    return false;
  }
}

/** The "Copy" and "Copy all files" buttons of one viewer. */
export function wireCopy(box: HTMLElement, viewer: HTMLElement): void {
  const button = box.querySelector<HTMLButtonElement>('[data-copy-v2]');
  let timer = 0;
  button?.addEventListener('click', () => {
    const file = findShownFile(viewer);
    if (!file) return;
    void copy(viewer, readSource(file), `${file.dataset.name} copied`).then(
      (copied) => {
        const label = button.querySelector('span');
        if (!copied || !label) return;
        // The width is kept, so the longer word moves nothing.
        button.style.minInlineSize = `${button.offsetWidth}px`;
        label.textContent = 'Copied';
        clearTimeout(timer);
        timer = window.setTimeout(() => (label.textContent = 'Copy'), 2000);
      },
    );
  });
  box.querySelector('[data-copy-all]')?.addEventListener('click', () => {
    const group = viewer.querySelector('[data-group]:not([hidden])');
    const files = [
      ...(group?.querySelectorAll<HTMLElement>('[data-file]') ?? []),
    ];
    const text = joinFiles(
      files.map((file) => ({
        name: file.dataset.name ?? '',
        code: readSource(file),
      })),
    );
    void copy(viewer, text, `${files.length} files copied`);
  });
}
