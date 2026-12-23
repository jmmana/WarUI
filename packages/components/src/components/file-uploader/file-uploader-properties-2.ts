import { RETRY_STATUSES } from './file-uploader-constants.js';
import type { WarFileUploaderTransport } from './file-uploader-types.js';
import type { PropertyDeclarations } from 'lit';
import { FileUploaderProperties1 } from './file-uploader-properties-1.js';

/** Reactive properties group 2 of the file-uploader. */
export class FileUploaderProperties2 extends FileUploaderProperties1 {
  static override properties: PropertyDeclarations = {
    headers: { attribute: false },
    fields: { attribute: false },
    transport: { attribute: false },
    signer: { attribute: false },
    chunked: { type: Boolean },
    chunkSize: { type: Number },
    retries: { type: Number },
    backoff: { type: Number },
    retryOn: { attribute: false },
    concurrency: { type: Number },
    autoUpload: { type: Boolean },
    timeout: { type: Number },
    stallTimeout: { type: Number },
    maxSpeed: { type: Number },
    checksum: {},
    resumable: { type: Boolean },
    resumeKey: {},
    networkAware: { type: Boolean },
    offline: { type: Boolean, reflect: true },
    summary: { type: Boolean },
    sortBy: {},
    sortable: { type: Boolean },
    groups: { attribute: false },
    metadataFields: { attribute: false },
    selectable: { type: Boolean },
    layout: { reflect: true },
    hideAfter: { type: Number },
    persistQueue: {},
  };

  declare headers: Record<string, string>;

  declare fields: Record<string, string>;

  /** Replaces the XMLHttpRequest transport, e.g. a mock server. */
  declare transport: WarFileUploaderTransport | undefined;

  /** Returns the target of each file, for direct-to-storage uploads. */
  declare signer:
    | ((file: File) => Promise<{
        url: string;
        method?: string;
        headers?: Record<string, string>;
      }>)
    | undefined;

  declare chunked: boolean;

  declare chunkSize: number;

  declare retries: number;

  /** First retry delay in milliseconds; doubles each time. */
  declare backoff: number;

  declare retryOn: number[];

  /** Uploads that run at once. */
  declare concurrency: number;

  declare autoUpload: boolean;

  declare timeout: number;

  declare stallTimeout: number;

  /** Bytes per second; 0 means no limit. */
  declare maxSpeed: number;

  declare checksum: '' | 'sha-256' | 'sha-1' | 'sha-512';

  declare resumable: boolean;

  declare resumeKey: string;

  /** Pauses uploads while `offline` and resumes them when it clears. */
  declare networkAware: boolean;

  declare offline: boolean;

  /** Shows the total progress bar and counts. */
  declare summary: boolean;

  declare sortBy: '' | 'name' | 'size' | 'status';

  /** Shows move up and move down buttons. */
  declare sortable: boolean;

  declare groups: {
    id: string;
    label: string;
    accept?: string;
    required?: boolean;
  }[];

  declare metadataFields: { name: string; label: string }[];

  declare selectable: boolean;

  declare layout: 'list' | 'grid' | 'compact' | 'button';

  /** Milliseconds after which finished rows disappear; 0 keeps them. */
  declare hideAfter: number;

  /** Storage key; when set the queue survives a reload. */
  declare persistQueue: string;

  declare protected pendingGroup: string | undefined;

  constructor() {
    super();
    this.headers = {};
    this.fields = {};
    this.transport = undefined;
    this.signer = undefined;
    this.chunked = false;
    this.chunkSize = 1_000_000;
    this.retries = 0;
    this.backoff = 500;
    this.retryOn = RETRY_STATUSES;
    this.concurrency = 3;
    this.autoUpload = true;
    this.timeout = 0;
    this.stallTimeout = 0;
    this.maxSpeed = 0;
    this.checksum = '';
    this.resumable = false;
    this.resumeKey = '';
    this.networkAware = false;
    this.offline = false;
    this.summary = false;
    this.sortBy = '';
    this.sortable = false;
    this.groups = [];
    this.metadataFields = [];
    this.selectable = false;
    this.layout = 'list';
    this.hideAfter = 0;
    this.persistQueue = '';
    this.pendingGroup = undefined;
  }
}
