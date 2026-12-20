import { defaultRegistration } from './file-uploader-constants.js';
import { type WarFileUploaderItem, type WarFileUploaderReject } from './file-uploader-types.js';
import { type WarFileUploaderProcessing, type WarFileUploaderImageRenderer } from './processing.js';
import { type WarFileUploaderCaptureKind, type WarFileUploaderMediaDevices } from './capture.js';
import { type WarFileUploaderBackgroundRegistration } from './background.js';
import { type WarFileUploaderDialog } from './dialogs.js';
import { type PropertyDeclarations } from 'lit';
import { FileUploaderProperties3 } from './file-uploader-properties-3.js';

/** Reactive properties group 4 of the file-uploader. */
export class FileUploaderProperties4 extends FileUploaderProperties3 {
  static override properties: PropertyDeclarations = {
    requireConsent: { type: Boolean },
    consent: { type: Boolean },
    existingFiles: { attribute: false },
    openMode: {},
    targets: { attribute: false },
    route: { attribute: false },
    quota: { type: Number },
    usedBytes: { type: Number },
    announce: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
    previews: { type: Boolean },
    editable: { type: Boolean },
    processing: { attribute: false },
    imageRenderer: { attribute: false },
    maxReadSize: { type: Number },
    captureModes: { attribute: false },
    mediaDevices: { attribute: false },
    maxRecordingTime: { type: Number },
    background: { type: Boolean },
    backgroundRegistration: { attribute: false },
    virtualRows: { type: Number },
    rowHeight: { type: Number },
    now: { attribute: false },
    generateId: { attribute: false },
    dialog: { state: true },
    scrolled: { state: true },
    announcement: { state: true },
    rejected: { state: true },
    dragging: { state: true },
    pageDragging: { state: true },
  };

  declare requireConsent: boolean;

  declare consent: boolean;

  declare existingFiles: WarFileUploaderItem[];

  declare openMode: 'download' | 'tab';

  declare targets: Record<string, string>;

  declare route: ((file: File) => string) | undefined;

  /** Bytes the user may store in total; 0 means no limit. */
  declare quota: number;

  declare usedBytes: number;

  /** Shows thumbnails, type icons and a preview button. */
  declare previews: boolean;

  /** Adds an edit button to images: crop, rotate and adjust. */
  declare editable: boolean;

  /** Changes made to every accepted file before it is sent. */
  declare processing: WarFileUploaderProcessing | undefined;

  /** Replaces the canvas drawing, e.g. in tests. */
  declare imageRenderer: WarFileUploaderImageRenderer | undefined;

  /** Files larger than this are never read into memory; 0 means no limit. */
  declare maxReadSize: number;

  /** Capture buttons to offer. */
  declare captureModes: WarFileUploaderCaptureKind[];

  /** Replaces `navigator.mediaDevices`. */
  declare mediaDevices: WarFileUploaderMediaDevices | undefined;

  /** Longest recording in milliseconds; 0 means no limit. */
  declare maxRecordingTime: number;

  /** Hands uploads to Background Fetch when a service worker allows it. */
  declare background: boolean;

  declare backgroundRegistration: () => Promise<
    WarFileUploaderBackgroundRegistration | undefined
  >;

  /** Renders only this many rows of a long list; 0 renders all. */
  declare virtualRows: number;

  /** Height of one virtual row in pixels. */
  declare rowHeight: number;

  /** Clock used for names and speed limits. */
  declare now: () => number;

  declare generateId: (() => string) | undefined;

  declare protected dialog: WarFileUploaderDialog | undefined;

  declare protected scrolled: number;

  declare announce: boolean;

  declare announceLevel: 'all' | 'errors';

  declare protected announcement: string;

  declare protected rejected: WarFileUploaderReject[];

  declare protected dragging: boolean;

  declare protected pageDragging: boolean;

  constructor() {
    super();
    this.requireConsent = false;
    this.consent = false;
    this.existingFiles = [];
    this.openMode = 'download';
    this.targets = {};
    this.route = undefined;
    this.quota = 0;
    this.usedBytes = 0;
    this.previews = false;
    this.editable = false;
    this.processing = undefined;
    this.imageRenderer = undefined;
    this.maxReadSize = 0;
    this.captureModes = [];
    this.mediaDevices = undefined;
    this.maxRecordingTime = 0;
    this.background = false;
    this.backgroundRegistration = defaultRegistration;
    this.virtualRows = 0;
    this.rowHeight = 40;
    this.now = () => Date.now();
    this.generateId = undefined;
    this.dialog = undefined;
    this.scrolled = 0;
    this.announce = false;
    this.announceLevel = 'all';
    this.announcement = '';
    this.rejected = [];
    this.dragging = false;
    this.pageDragging = false;
  }
}
