import type { PropertyDeclarations } from 'lit';
import { WarElement } from '../../base/war-element.js';
import type {
  WarFileItem,
  WarFilePermissions,
  WarFileProvider,
  WarFileSelectionMode,
  WarFileSortDirection,
  WarFileSortKey,
  WarFileView,
} from './file-manager-types.js';

/** The public properties of the file manager. */
export class FileManagerProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    items: { attribute: false },
    provider: { attribute: false },
    folderId: { attribute: 'folder-id' },
    view: { reflect: true },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    selectionMode: { attribute: 'selection-mode' },
    selectedIds: { attribute: false },
    query: {},
    readOnly: { type: Boolean, reflect: true, attribute: 'read-only' },
    permissions: { attribute: false },
    accept: {},
    maxSize: { type: Number, attribute: 'max-size' },
    maxFiles: { type: Number, attribute: 'max-files' },
    hideTree: { type: Boolean, reflect: true, attribute: 'hide-tree' },
    details: { type: Boolean, reflect: true },
    rootLabel: { attribute: 'root-label' },
    label: {},
  };

  /** Files and folders, with the content of a folder in its `children`. */
  declare items: readonly WarFileItem[];
  /** The application's methods; with `list`, folders are read from it. */
  declare provider: WarFileProvider | undefined;
  /** The folder on screen; `''` is the root. */
  declare folderId: string;
  declare view: WarFileView;
  declare sortBy: WarFileSortKey;
  declare sortDirection: WarFileSortDirection;
  declare selectionMode: WarFileSelectionMode;
  declare selectedIds: readonly string[];
  /** Filters the folder on screen by name. */
  declare query: string;
  /** Hides every action that changes files. */
  declare readOnly: boolean;
  /** Actions that are `false` are not offered. */
  declare permissions: WarFilePermissions | undefined;
  /** Upload types, as in a file input: `.pdf,image/*`. */
  declare accept: string;
  /** Largest upload in bytes; 0 means no limit. */
  declare maxSize: number;
  /** Most files per upload; 0 means no limit. */
  declare maxFiles: number;
  /** Hides the folder tree. */
  declare hideTree: boolean;
  /** Shows the pane with the data of the selected item. */
  declare details: boolean;
  /** Name of the root folder. */
  declare rootLabel: string;
  /** Accessible name of the manager. */
  declare label: string;

  constructor() {
    super();
    this.items = [];
    this.provider = undefined;
    this.folderId = '';
    this.view = 'list';
    this.sortBy = 'name';
    this.sortDirection = 'asc';
    this.selectionMode = 'multiple';
    this.selectedIds = [];
    this.query = '';
    this.readOnly = false;
    this.permissions = undefined;
    this.accept = '';
    this.maxSize = 0;
    this.maxFiles = 0;
    this.hideTree = false;
    this.details = false;
    this.rootLabel = '';
    this.label = '';
  }
}
