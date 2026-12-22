import type { WarLightbox } from './war-lightbox.js';
import { getUrl, writeHistory, clearHash, openFromUrl, enterFullscreen, exitFullscreen } from './lightbox-dialog.js';
import { stack } from './lightbox-constants.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import { getLightboxHost } from './lightbox-host.js';
import { type WarLightboxCause, type WarLightboxState } from './lightbox-types.js';
import { goTo, next, previous, updateItem, appendItems, setGroup, fetchMore, reload, source, preloadNeighbours, preloaded, play, pause, toggleSelected, fromLinks } from './lightbox-navigation.js';
import { type WarLightboxItem, type WarLightboxView } from './lightbox-model.js';
import { stageBox, setView, canZoom, zoomTo, zoomIn, zoomOut, panBy, rotate, flip, resetView } from './lightbox-viewport.js';
import { copyLink, share, openOriginal, handlePrint as print, exportSet, showHelp, showOverview, toggleInfo } from './lightbox-sharing.js';
import { getState, setState, savePreferences, restorePreferences, resetPreferences, model, setModel, diagnostics, retry, onTrigger } from './lightbox-state.js';
import { LightboxBaseBehavior1 } from './lightbox-base-behavior-1.js';

/** Behavior group 2 of the lightbox. */
export class LightboxBaseBehavior2 extends LightboxBaseBehavior1 {
  protected show(): void {
    const dialog = getLightboxHost(this).dialog;
    if (!dialog || dialog.open) return;
    if (getLightboxHost(this).zoomFromThumb && getLightboxHost(this).opener?.getBoundingClientRect) {
      const box = getLightboxHost(this).opener!.getBoundingClientRect();
      const view = this.ownerDocument.defaultView!;
      dialog.style.setProperty(
        '--from-x',
        `${box.x + box.width / 2 - view.innerWidth / 2}px`,
      );
      dialog.style.setProperty(
        '--from-y',
        `${box.y + box.height / 2 - view.innerHeight / 2}px`,
      );
      dialog.style.setProperty(
        '--from-scale',
        String(Math.max(0.05, box.width / (view.innerWidth || 1))),
      );
    }
    const modal = getLightboxHost(this).modal && getLightboxHost(this).mode !== 'dock';
    if (modal && typeof dialog.showModal === 'function') dialog.showModal();
    else if (typeof dialog.show === 'function') dialog.show();
    else dialog.setAttribute('open', '');
    stack.push(this as unknown as WarLightbox);
    if (modal && getLightboxHost(this).lockScroll) {
      const doc = this.ownerDocument;
      const bar =
        (doc.defaultView?.innerWidth ?? 0) - doc.documentElement.clientWidth;
      const style = doc.documentElement.style;
      const before = style.paddingInlineEnd;
      if (getLightboxHost(this).scrollbarCompensation && bar > 0)
        style.paddingInlineEnd = `${bar}px`;
      const unlock = lockScroll(doc);
      getLightboxHost(this).release = () => {
        unlock();
        style.paddingInlineEnd = before;
      };
    }
    this.renderRoot.querySelector<HTMLElement>('.close')?.focus();
    if (getLightboxHost(this).autoplay) this.play();
    this.writeHistory();
    void this.fetchMore();
    this.preloadNeighbours();
  }

  protected hide(): void {
    const dialog = getLightboxHost(this).dialog;
    const at = stack.indexOf(this as unknown as WarLightbox);
    if (at >= 0) stack.splice(at, 1);
    if (dialog?.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    getLightboxHost(this).release?.();
    getLightboxHost(this).release = null;
    this.pause();
    getLightboxHost(this).panel = null;
    getLightboxHost(this).printing = false;
    if (getLightboxHost(this).history) this.clearHash();
    if (this.ownerDocument.fullscreenElement === this)
      void this.ownerDocument.exitFullscreen?.();
    (getLightboxHost(this).opener as HTMLElement | null)?.focus?.();
  }

  /** The address that reopens the current slide. */
  getUrl(): string { return getUrl(getLightboxHost(this)); }

  protected writeHistory(): void { writeHistory(getLightboxHost(this)); }

  protected clearHash(): void { clearHash(getLightboxHost(this)); }

  /** Opens the slide named by the address, if any. */
  openFromUrl(url?: string): boolean { return openFromUrl(getLightboxHost(this), url); }

  async enterFullscreen(): Promise<void> { return enterFullscreen(getLightboxHost(this)); }

  async exitFullscreen(): Promise<void> { return exitFullscreen(getLightboxHost(this)); }

  goTo(index: number, cause: WarLightboxCause = 'api'): boolean { return goTo(getLightboxHost(this), index, cause); }

  next(cause: WarLightboxCause = 'api'): boolean { return next(getLightboxHost(this), cause); }

  previous(cause: WarLightboxCause = 'api'): boolean { return previous(getLightboxHost(this), cause); }

  /** Changes one item in place. */
  updateItem(index: number, changes: WarLightboxItem): void { updateItem(getLightboxHost(this), index, changes); }

  appendItems(items: readonly WarLightboxItem[]): void { appendItems(getLightboxHost(this), items); }

  /** Opens another set. */
  setGroup(group: string): void { setGroup(getLightboxHost(this), group); }

  protected async fetchMore(): Promise<void> { return fetchMore(getLightboxHost(this)); }

  /** Reloads the set from `loadMore` for the current filter. */
  async reload(): Promise<void> { return reload(getLightboxHost(this)); }

  protected source(index: number): string { return source(getLightboxHost(this), index); }

  protected preloadNeighbours(): void { preloadNeighbours(getLightboxHost(this)); }

  /** Addresses currently held ready. */
  get preloaded(): string[] { return preloaded(getLightboxHost(this)); }

  play(): void { play(getLightboxHost(this)); }

  pause(): void { pause(getLightboxHost(this)); }

  toggleSelected(index = getLightboxHost(this).index): void { toggleSelected(getLightboxHost(this), index); }

  protected get stageBox(): DOMRect | undefined { return stageBox(getLightboxHost(this)); }

  protected setView(view: WarLightboxView): void { setView(getLightboxHost(this), view); }

  protected get canZoom(): boolean { return canZoom(getLightboxHost(this)); }

  zoomTo(zoom: number, x = 0, y = 0): void { zoomTo(getLightboxHost(this), zoom, x, y); }

  zoomIn(): void { zoomIn(getLightboxHost(this)); }

  zoomOut(): void { zoomOut(getLightboxHost(this)); }

  panBy(x: number, y: number): void { panBy(getLightboxHost(this), x, y); }

  rotate(degrees = 90): void { rotate(getLightboxHost(this), degrees); }

  flip(axis: 'x' | 'y' = 'x'): void { flip(getLightboxHost(this), axis); }

  resetView(): void { resetView(getLightboxHost(this)); }

  async copyLink(): Promise<boolean> { return copyLink(getLightboxHost(this)); }

  async share(): Promise<boolean> { return share(getLightboxHost(this)); }

  openOriginal(): string { return openOriginal(getLightboxHost(this)); }

  /** Prints the current slide, or every item with `print-layout="sheet"`. */
  print(): void { print(getLightboxHost(this)); }

  /** A printable contact sheet of the set as HTML text. */
  exportSet(): string { return exportSet(getLightboxHost(this)); }

  showHelp(): void { showHelp(getLightboxHost(this)); }

  showOverview(): void { showOverview(getLightboxHost(this)); }

  toggleInfo(): void { toggleInfo(getLightboxHost(this)); }

  getState(): WarLightboxState { return getState(getLightboxHost(this)); }

  setState(state: Partial<WarLightboxState>): void { setState(getLightboxHost(this), state); }

  protected savePreferences(): void { savePreferences(getLightboxHost(this)); }

  protected restorePreferences(): void { restorePreferences(getLightboxHost(this)); }

  resetPreferences(): void { resetPreferences(getLightboxHost(this)); }

  /** The items through `adapter.fromModel`, or the plain array. */
  get model(): unknown { return model(getLightboxHost(this)); }

  set model(source: unknown) { setModel(getLightboxHost(this), source); }

  /** Items made from links (`<a href>`) under `root`. */
  fromLinks(root: ParentNode = this, selector = getLightboxHost(this).selector || 'a[href]') { return fromLinks(getLightboxHost(this), root, selector); }

  diagnostics(): { renders: number; lastRenderMs: number; timers: number; cached: number; thumbs: number; items: number; } { return diagnostics(getLightboxHost(this)); }

  /** Clears an error state and loads the failed slide again. */
  retry(): void { retry(getLightboxHost(this)); }

  protected readonly onTrigger = (event: Event): void => onTrigger(getLightboxHost(this), event);
}
