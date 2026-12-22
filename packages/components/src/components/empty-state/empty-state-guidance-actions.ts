/** Tutorial and file import actions of the guidance controls. */
import type { EmptyStateHost } from './empty-state-host.js';

/** Loads the tutorial view and opens it, unless the host moved on. */
export async function handleTutorialOpen(host: EmptyStateHost): Promise<void> {
  const request = ++host.tutorialGeneration;
  host.tutorialStatus = 'loading';
  host.action('tutorial', 'user');
  try {
    const { renderTutorial } = await import('./tutorial.js');
    if (request !== host.tutorialGeneration || !host.isConnected) return;
    host.renderTutorial = renderTutorial;
    host.mediaOpen = true;
    host.tutorialStatus = 'open';
  } catch {
    if (request === host.tutorialGeneration && host.isConnected) {
      host.tutorialStatus = 'failed';
    }
  }
}

/** Imports the dropped files. */
export function handleFileDrop(host: EmptyStateHost, event: DragEvent): void {
  event.preventDefault();
  handleFileImport(host, event.dataTransfer?.files);
}

/** Announces the chosen files and reports them to the application. */
export function handleFileImport(host: EmptyStateHost, files: FileList | null | undefined): void {
  if (!files?.length) return;
  host.announce(
    host.message(files.length === 1 ? 'fileSelected' : 'filesSelected', {
      count: files.length,
    }),
  );
  host.action('import', 'user', { files: Array.from(files) });
}
