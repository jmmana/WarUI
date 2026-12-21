import type { WarAvatarSize, WarAvatar } from './war-avatar.js';
import { WarElement } from '../../base/war-element.js';

export const LAYOUTS = ['stack', 'row', 'grid', 'list'] as const;

export const SPACINGS = ['none', 'xs', 'sm', 'md', 'lg'] as const;

export const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export const SELECTION_MODES = ['none', 'single', 'multiple'] as const;

export const MAX_OVERLAP = 80;

export const DEFAULT_OVERLAP = 25;

export const MAX_COUNTER = 999;


export type WarAvatarGroupLayout = (typeof LAYOUTS)[number];

export type WarAvatarGroupSpacing = (typeof SPACINGS)[number];

export type WarAvatarGroupSelectionMode = (typeof SELECTION_MODES)[number];


/** Field names used to map person records into generated avatar elements. */
export interface WarAvatarGroupFields {
  name?: string;
  value?: string;
  src?: string;
  status?: string;
  label?: string;
  subtitle?: string;
}

export type WarAvatarGroupItem = Readonly<Record<string, unknown>>;
/** Parses a count into a non-negative whole number, or 0 when it is not a positive finite number. */
export function parseCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/** Holds the reactive properties, their defaults and the shared state of the avatar group. */
export class AvatarGroupPropertiesBase extends WarElement {
  static override properties = {
    label: { reflect: true },
    layout: { reflect: true },
    overlap: { type: Number, reflect: true },
    spacing: { reflect: true },
    wrap: { type: Boolean, reflect: true },
    size: { reflect: true },
    max: { type: Number, reflect: true },
    overflowLabel: { attribute: 'overflow-label' },
    addButton: { type: Boolean, attribute: 'add-button', reflect: true },
    addLabel: { attribute: 'add-label' },
    capacity: { type: Number, reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected', reflect: true },
    disabled: { type: Boolean, reflect: true },
    items: { attribute: false },
    fields: { attribute: false },
    count: { state: true },
  };


  declare label: string;

  declare layout: WarAvatarGroupLayout;

  declare overlap: number;

  declare spacing: WarAvatarGroupSpacing;

  declare wrap: boolean;

  declare size: WarAvatarSize;

  declare max: number;

  declare overflowLabel: string;

  declare addButton: boolean;

  declare addLabel: string;

  declare capacity: number;

  declare selectionMode: WarAvatarGroupSelectionMode;

  declare maxSelected: number;

  declare disabled: boolean;

  declare items: readonly WarAvatarGroupItem[] | undefined;

  declare fields: WarAvatarGroupFields;

  declare protected count: number;


  protected readonly disabledByGroup = new WeakSet<WarAvatar>();


  constructor() {
    super();
    this.label = '';
    this.layout = 'stack';
    this.overlap = DEFAULT_OVERLAP;
    this.spacing = 'sm';
    this.wrap = false;
    this.size = 'md';
    this.max = 0;
    this.overflowLabel = '{count} more';
    this.addButton = false;
    this.addLabel = 'Add person';
    this.capacity = 0;
    this.selectionMode = 'none';
    this.maxSelected = 0;
    this.disabled = false;
    this.items = undefined;
    this.fields = { name: 'name', value: 'id', src: 'src', status: 'status', label: 'name', subtitle: 'subtitle' };
    this.count = 0;
  }
}
