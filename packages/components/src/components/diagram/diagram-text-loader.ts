import type { DiagramMessages } from '@warlockcode/warui-core/diagram/i18n';

/** Fetches the texts of the names once, only for a language that needs them. */
export class DiagramTextLoader {
  messages?: Readonly<Record<string, DiagramMessages>>;
  private loading = false;

  /** Loads the texts and calls `onReady` to draw again with them. */
  load(onReady: () => void): void {
    if (this.loading) return;
    this.loading = true;
    import('./diagram-texts.js').then(
      (module) => {
        this.messages = module.DIAGRAM_TEXTS;
        onReady();
      },
      // Offline: the English texts stay, and the next language change tries again.
      () => (this.loading = false),
    );
  }
}
