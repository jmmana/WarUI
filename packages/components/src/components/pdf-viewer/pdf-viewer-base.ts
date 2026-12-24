/** Properties, state and defaults of the PDF viewer. */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/pdf-viewer';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type {
  WarPdfViewerDocument,
  WarPdfViewerEngine,
  WarPdfViewerErrorKind,
  WarPdfViewerInput,
  WarPdfViewerSearchDetail,
  WarPdfViewerSidebar,
  WarPdfViewerState,
  WarPdfViewerZoom,
} from './pdf-viewer-types.js';
import { getRotation, parseZoom } from './pdf-viewer-zoom.js';

registerMessages('pdfViewer', 'en', en);

export abstract class PdfViewerBase extends WarElement {
  static override properties = {
    engine: { attribute: false },
    src: { type: String },
    page: { type: Number, reflect: true },
    zoom: { converter: { fromAttribute: parseZoom } },
    rotation: { type: Number },
    sidebar: { type: String, reflect: true },
    minZoom: { type: Number, attribute: 'min-zoom' },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    fileName: { type: String, attribute: 'file-name' },
    label: { type: String },
    password: { attribute: false },
    hideToolbar: { type: Boolean, attribute: 'hide-toolbar', reflect: true },
    disableSearch: { type: Boolean, attribute: 'disable-search' },
    disableDownload: { type: Boolean, attribute: 'disable-download' },
    disablePrint: { type: Boolean, attribute: 'disable-print' },
    status: { state: true },
    totalPages: { state: true },
    errorKind: { state: true },
    progress: { state: true },
    isPasswordWrong: { state: true },
    isSearchOpen: { state: true },
    searchInfo: { state: true },
    zoomPercent: { state: true },
    printing: { state: true },
    failedChunk: { state: true },
  };

  /** The PDF engine of your application; nothing opens without it. */
  declare engine: WarPdfViewerEngine | null;
  /** Address, `File`, `Blob`, `ArrayBuffer` or bytes of the document. */
  declare src: WarPdfViewerInput;
  /** Current page, from 1. */
  declare page: number;
  /** A percentage, `fit-width` or `fit-page`. */
  declare zoom: WarPdfViewerZoom;
  /** Extra clockwise rotation: 0, 90, 180 or 270. */
  declare rotation: number;
  /** Side panel: closed (empty), `thumbnails` or `outline`. */
  declare sidebar: WarPdfViewerSidebar;
  declare minZoom: number;
  declare maxZoom: number;
  /** Name of the downloaded file. */
  declare fileName: string;
  /** Accessible name of the viewer. */
  declare label: string;
  /** Password of an encrypted document; the viewer asks when it is missing. */
  declare password: string;
  declare hideToolbar: boolean;
  declare disableSearch: boolean;
  declare disableDownload: boolean;
  declare disablePrint: boolean;

  /** @internal */ declare status: WarPdfViewerState;
  /** @internal */ declare totalPages: number;
  /** @internal */ declare errorKind: WarPdfViewerErrorKind;
  /** @internal */ declare progress: number;
  /** @internal */ declare isPasswordWrong: boolean;
  /** @internal */ declare isSearchOpen: boolean;
  /** @internal */ declare searchInfo: WarPdfViewerSearchDetail;
  /** @internal */ declare zoomPercent: number;
  /** @internal */ declare printing: { done: number; total: number } | null;
  /** @internal */ declare failedChunk: boolean;
  /** @internal The open document. */
  handle: WarPdfViewerDocument | null = null;
  /** @internal */
  readonly announcer = new LiveRegionController(this, { debounce: 300 });

  constructor() {
    super();
    this.engine = null;
    this.src = null;
    this.page = 1;
    this.zoom = 'fit-width';
    this.rotation = 0;
    this.sidebar = '';
    this.minZoom = 25;
    this.maxZoom = 500;
    this.fileName = '';
    this.label = '';
    this.password = '';
    this.hideToolbar = false;
    this.disableSearch = false;
    this.disableDownload = false;
    this.disablePrint = false;
    this.status = 'idle';
    this.totalPages = 0;
    this.errorKind = 'load';
    this.progress = 0;
    this.isPasswordWrong = false;
    this.isSearchOpen = false;
    this.searchInfo = { query: '', current: 0, total: 0, busy: false };
    this.zoomPercent = 100;
    this.printing = null;
    this.failedChunk = false;
  }

  /** @internal Rotation snapped to a quarter turn. */
  get turn(): number {
    return getRotation(this.rotation);
  }

  /** @internal The locale of the component. */
  get locale(): string {
    return resolveLocale(
      closestAttribute(this, 'lang') || WarUIConfig.get().locale,
    );
  }

  /** @internal A built-in text in the current locale. */
  getText(key: string, values: Record<string, string | number> = {}): string {
    return lookupMessage(key, this.locale, values);
  }

  /** @internal Tells screen readers about a change. */
  announceText(
    key: string,
    values: Record<string, string | number> = {},
  ): void {
    this.announcer.announce(this.getText(key, values));
  }

  /** @internal Dispatches a `war-` event of the viewer. */
  send<T>(name: string, detail: T, cancelable = false): boolean {
    return this.emit(name, detail, { cancelable });
  }

  /** @internal Writing direction, for keys and mirrored icons. */
  get isRtl(): boolean {
    return this.direction === 'rtl';
  }
}
