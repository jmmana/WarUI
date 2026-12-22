import type { WarFileUploaderItem } from './file-uploader-types.js';
import type { PropertyDeclarations } from 'lit';
import { FileUploaderBaseBehavior3 } from './file-uploader-base-behavior-3.js';

/** Reactive properties group 1 of the file-uploader. */
export class FileUploaderProperties1 extends FileUploaderBaseBehavior3 {
  static override properties: PropertyDeclarations = {
    accept: {},
    multiple: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: {},
    hint: {},
    items: { attribute: false },
    maxSize: { type: Number },
    minSize: { type: Number },
    allowEmpty: { type: Boolean },
    maxFiles: { type: Number },
    maxTotalSize: { type: Number },
    maxSizeByType: { attribute: false },
    sniffType: { type: Boolean },
    namePattern: {},
    sanitizeNames: { type: Boolean },
    duplicates: {},
    pasteFiles: { type: Boolean },
    pageDrop: { type: Boolean, reflect: true },
    directory: { type: Boolean },
    ignorePatterns: { attribute: false },
    capture: {},
    warnSize: { type: Number },
    validators: { attribute: false },
    imageRules: { attribute: false },
    mediaRules: { attribute: false },
    documentRules: { attribute: false },
    confirm: { attribute: false },
    initialFiles: { attribute: false },
    action: {},
    method: {},
  };

  declare accept: string;

  declare multiple: boolean;

  declare disabled: boolean;

  declare label: string;

  declare hint: string;

  declare items: WarFileUploaderItem[];

  /** Largest allowed size in bytes; 0 means no limit. */
  declare maxSize: number;

  declare minSize: number;

  declare allowEmpty: boolean;

  /** Most files in the list; 0 means no limit. */
  declare maxFiles: number;

  declare maxTotalSize: number;

  /** Size limits by MIME prefix or extension, e.g. `{ 'image/*': 1e6 }`. */
  declare maxSizeByType: Record<string, number>;

  /** Compares the first bytes of a file with its extension. */
  declare sniffType: boolean;

  /** Regular expression every file name must match. */
  declare namePattern: string;

  declare sanitizeNames: boolean;

  declare duplicates: 'allow' | 'skip' | 'rename' | 'ask';

  declare pasteFiles: boolean;

  /** Accepts drops anywhere on the page and shows an overlay. */
  declare pageDrop: boolean;

  declare directory: boolean;

  /** Names skipped when adding a folder; `*` is a wildcard. */
  declare ignorePatterns: string[];

  declare capture: '' | 'user' | 'environment';

  /** Files larger than this ask `confirm` first; 0 disables. */
  declare warnSize: number;

  declare validators: ((
    file: File,
  ) => string | undefined | Promise<string | undefined>)[];

  declare imageRules: {
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    aspectRatio?: number;
  };

  declare mediaRules: { maxDuration?: number };

  declare documentRules: { maxPages?: number; blockProtected?: boolean };

  declare confirm:
    ((message: string, file: File) => boolean | Promise<boolean>) | undefined;

  declare initialFiles: File[];

  /** Upload URL. Without it the application owns the upload. */
  declare action: string;

  declare method: string;

  constructor() {
    super();
    this.accept = '';
    this.multiple = false;
    this.disabled = false;
    this.label = '';
    this.hint = '';
    this.items = [];
    this.maxSize = 0;
    this.minSize = 0;
    this.allowEmpty = true;
    this.maxFiles = 0;
    this.maxTotalSize = 0;
    this.maxSizeByType = {};
    this.sniffType = false;
    this.namePattern = '';
    this.sanitizeNames = false;
    this.duplicates = 'allow';
    this.pasteFiles = false;
    this.pageDrop = false;
    this.directory = false;
    this.ignorePatterns = [];
    this.capture = '';
    this.warnSize = 0;
    this.validators = [];
    this.imageRules = {};
    this.mediaRules = {};
    this.documentRules = {};
    this.confirm = undefined;
    this.initialFiles = [];
    this.action = '';
    this.method = 'POST';
  }
}
