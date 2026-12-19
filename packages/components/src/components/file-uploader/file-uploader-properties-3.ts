import { type WarFileUploaderItem, type WarFileUploaderRequest, type WarFileUploaderResult } from './file-uploader-types.js';
import { type PropertyDeclarations } from 'lit';
import { FileUploaderProperties2 } from './file-uploader-properties-2.js';

/** Reactive properties group 3 of the file-uploader. */
export class FileUploaderProperties3 extends FileUploaderProperties2 {
  static override properties: PropertyDeclarations = {
    density: { reflect: true },
    size: { reflect: true },
    theme: { reflect: true },
    dropzoneStyle: { attribute: 'dropzone-style', reflect: true },
    progressStyle: { attribute: 'progress-style', reflect: true },
    itemTemplate: { attribute: false },
    messages: { attribute: false },
    locale: {},
    sizeUnits: { attribute: 'size-units' },
    numberingSystem: { attribute: 'numbering-system' },
    dateFormat: { attribute: 'date-format' },
    timeZone: { attribute: 'time-zone' },
    truncate: {},
    maxNameLength: { type: Number },
    normalizeName: { type: Boolean },
    pseudoLocale: { type: Boolean },
    typeNames: { attribute: false },
    showTypes: { type: Boolean },
    showDates: { type: Boolean },
    motion: { reflect: true },
    touchTargets: { type: Boolean, reflect: true, attribute: 'touch-targets' },
    buildRequest: { attribute: false },
    getToken: { attribute: false },
    responseMapper: { attribute: false },
    onRemove: { attribute: false },
    undoWindow: { type: Number },
    name: {},
    required: { type: Boolean, reflect: true },
    blockSubmit: { type: Boolean },
    security: {},
    scanHook: { attribute: false },
  };

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare size: 'sm' | 'md' | 'lg';

  declare theme: '' | 'high-contrast';

  declare dropzoneStyle: 'dashed' | 'solid' | 'filled';

  declare progressStyle: 'bar' | 'thin' | 'segmented';

  /** Replaces the content of a row; the buttons stay. */
  declare itemTemplate: ((item: WarFileUploaderItem) => unknown) | undefined;

  /** Texts that replace the built-in ones, by key. */
  declare messages: Record<string, string>;

  declare locale: string;

  declare sizeUnits: 'si' | 'binary';

  declare numberingSystem: string;

  declare dateFormat: 'short' | 'medium' | 'long' | 'relative';

  declare timeZone: string;

  declare truncate: '' | 'middle';

  declare maxNameLength: number;

  declare normalizeName: boolean;

  declare pseudoLocale: boolean;

  declare typeNames: Record<string, string>;

  declare showTypes: boolean;

  declare showDates: boolean;

  /** Writes status changes to a live region. */
  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  /** Last chance to change a request: URL, headers or fields. */
  declare buildRequest:
    ((request: WarFileUploaderRequest) => WarFileUploaderRequest) | undefined;

  declare getToken: ((refresh: boolean) => Promise<string>) | undefined;

  declare responseMapper:
    ((body: unknown) => WarFileUploaderResult) | undefined;

  /** Called when a removal is final, e.g. to delete on the server. */
  declare onRemove:
    ((item: WarFileUploaderItem) => void | Promise<void>) | undefined;

  /** Milliseconds during which a removal can be undone; 0 removes at once. */
  declare undoWindow: number;

  declare name: string;

  declare required: boolean;

  /** Makes the form invalid while files are uploading. */
  declare blockSubmit: boolean;

  declare security: 'off' | 'strict';

  declare scanHook: ((file: File) => Promise<boolean>) | undefined;

  constructor() {
    super();
    this.density = 'comfortable';
    this.size = 'md';
    this.theme = '';
    this.dropzoneStyle = 'dashed';
    this.progressStyle = 'bar';
    this.itemTemplate = undefined;
    this.messages = {};
    this.locale = '';
    this.sizeUnits = 'si';
    this.numberingSystem = '';
    this.dateFormat = 'medium';
    this.timeZone = '';
    this.truncate = '';
    this.maxNameLength = 0;
    this.normalizeName = false;
    this.pseudoLocale = false;
    this.typeNames = {};
    this.showTypes = false;
    this.showDates = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.buildRequest = undefined;
    this.getToken = undefined;
    this.responseMapper = undefined;
    this.onRemove = undefined;
    this.undoWindow = 0;
    this.name = '';
    this.required = false;
    this.blockSubmit = false;
    this.security = 'off';
    this.scanHook = undefined;
  }
}
